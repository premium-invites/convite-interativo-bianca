/**
 * Premium Invites Studio | RSVP v1.4 | Supabase Edge Function
 * Deploy com verify_jwt=false: ações de convidados usam token aleatório;
 * relatório privado EXIGE JWT de Supabase Auth + e-mail autorizado por evento.
 * Chaves secretas ficam exclusivamente nas variáveis do Supabase.
 */
import { createClient } from 'npm:@supabase/supabase-js@2.95.0';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL') || '';
function keyFromJson(name: string): string {
  try { return JSON.parse(Deno.env.get(name) || '{}')?.default || ''; }
  catch { return ''; }
}
const SERVICE_KEY = keyFromJson('SUPABASE_SECRET_KEYS') || Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
const PUBLIC_KEY = keyFromJson('SUPABASE_PUBLISHABLE_KEYS') || Deno.env.get('SUPABASE_ANON_KEY') || '';
if (!SUPABASE_URL || !SERVICE_KEY || !PUBLIC_KEY) {
  console.error('RSVP não configurado: verifique as secrets SUPABASE_URL e chaves pública/servidor.');
}

const service = createClient(SUPABASE_URL, SERVICE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const authClient = createClient(SUPABASE_URL, PUBLIC_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, apikey, x-client-info',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Cache-Control': 'no-store',
  'Vary': 'Origin',
};
function answer(data: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...cors, 'Content-Type': 'application/json; charset=utf-8' },
  });
}
function fail(message: string, status = 400): Response {
  return answer({ error: message }, status);
}
const eventPattern = /^[a-z0-9][a-z0-9-]{2,79}$/;
const tokenPattern = /^[0-9a-f]{64}$/;
const actionNames = new Set(['consultar', 'registrar', 'alterar', 'listar']);

async function sha256(input: string): Promise<string> {
  const data = new TextEncoder().encode(input);
  const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', data));
  return Array.from(bytes, x => x.toString(16).padStart(2, '0')).join('');
}
function toPublic(row: Record<string, unknown> | null) {
  if (!row) return null;
  return {
    nome: row.nome,
    presente: row.presente,
    pessoas: row.pessoas,
    criadoEm: row.criado_em,
    atualizadoEm: row.atualizado_em,
  };
}
function validPeople(presente: boolean, input: unknown, evento: Record<string, unknown>): number | null {
  if (!presente) return 0;
  if (typeof input !== 'number' || !Number.isInteger(input)) return null;
  const max = evento.permitir_acompanhantes ? Number(evento.max_acompanhantes || 0) : 0;
  return input >= 1 && input <= 1 + max ? input : null;
}
async function authorizeOwner(request: Request, eventoId: string) {
  const header = request.headers.get('Authorization') || '';
  if (!header.startsWith('Bearer ')) return false;
  const bearer = header.slice(7).trim();
  if (!bearer) return false;
  const { data, error } = await authClient.auth.getUser(bearer);
  const user = data?.user;
  if (error || !user || !user.email || !(user.email_confirmed_at || user.confirmed_at)) return false;
  const email = user.email.trim().toLowerCase();
  const { data: allowed, error: allowError } = await service
    .from('rsvp_admin_emails').select('evento_id')
    .eq('evento_id', eventoId).eq('email', email).maybeSingle();
  if (allowError) throw new Error('Falha na autorização da cliente');
  return Boolean(allowed);
}
// Acesso por link privado. A chave bruta nunca é armazenada no banco,
 // nem fica exposta nos arquivos públicos do GitHub.
async function authorizePrivatePanel(token: unknown, eventoId: string): Promise<boolean> {
  if (typeof token !== 'string' || !tokenPattern.test(token)) return false;
  const tokenHash = await sha256('painel:' + eventoId + ':' + token);
  const { data, error } = await service.from('rsvp_links_painel')
    .select('ativo')
    .eq('evento_id', eventoId)
    .eq('token_hash', tokenHash)
    .maybeSingle();
  if (error) throw new Error('Falha ao validar acesso ao painel');
  return data?.ativo === true;
}

async function enforceRate(req: Request, eventoId: string, action: string) {
  // O endereço não é armazenado: usa-se somente um hash com segredo do servidor.
  const ip = (req.headers.get('cf-connecting-ip') || req.headers.get('x-forwarded-for') || '')
    .split(',')[0].trim().slice(0, 100);
  if (!ip) return false; // falha fechada para evitar abuso sem identificação de origem
  const fingerprint = await sha256(`${SERVICE_KEY}|${eventoId}|${action}|${ip}`);
  const max = action === 'registrar' ? 30 : action === 'alterar' ? 100 : 180;
  const { data, error } = await service.rpc('rsvp_consumir_limite', {
    p_evento_id: eventoId,
    p_fingerprint: fingerprint,
    p_max: max,
    p_janela_segundos: 3600,
  });
  if (error) throw new Error('Não foi possível validar o limite de solicitações');
  return data === true;
}

// Notificações opcionais. Configuração por evento permanece no banco protegido.
// RESEND_API_KEY e RSVP_EMAIL_FROM são secrets do Supabase, nunca do navegador.
declare const EdgeRuntime: { waitUntil(task: Promise<unknown>): void };

function csvCell(value: unknown): string {
  let s = String(value ?? '');
  if (/^[\s\t\r\n]*[=+\-@]/.test(s)) s = "'" + s;
  return '"' + s.replaceAll('"', '""') + '"';
}
function csvBase64(value: string): string {
  const bytes = new TextEncoder().encode(value);
  let data = '';
  for (let i = 0; i < bytes.length; i += 8192) {
    data += String.fromCharCode(...bytes.subarray(i, i + 8192));
  }
  return btoa(data);
}
async function exportCsvForEmail(eventoId: string): Promise<{ base64: string, total: number } | null> {
  const linhas: Record<string, unknown>[] = [];
  // Evita anexos excessivos. Se o limite for excedido, ainda manda o aviso sem anexo.
  for (let offset = 0; offset < 5000; offset += 500) {
    const { data, error } = await service.from('rsvp_confirmacoes')
      .select('nome,presente,pessoas,criado_em,atualizado_em')
      .eq('evento_id', eventoId)
      .order('criado_em', { ascending: true })
      .order('id', { ascending: true }).range(offset, offset + 499);
    if (error) throw error;
    linhas.push(...(data || []));
    if (!data || data.length < 500) break;
    if (offset + 500 >= 5000) return null;
  }
  const cab = ['Nome','Confirmou presença','Acompanhantes','Total de pessoas','Criado em','Atualizado em'];
  const texto = [cab, ...linhas.map(r => [
    r.nome, r.presente ? 'Sim' : 'Não',
    r.presente ? Math.max(0, Number(r.pessoas || 0) - 1) : 0,
    r.pessoas, r.criado_em, r.atualizado_em
  ])].map(line => line.map(csvCell).join(';')).join('\r\n');
  return { base64: csvBase64('\uFEFFsep=;\r\n' + texto), total: linhas.length };
}
async function notifyEmail(eventoId: string, registro: Record<string, unknown>, acao: 'registrar' | 'alterar'): Promise<void> {
  try {
    const { data: config, error: cfgError } = await service.from('rsvp_email_config')
      .select('ativo,destinatario,nome_evento,anexar_lista_csv').eq('evento_id', eventoId).maybeSingle();
    if (cfgError) throw cfgError;
    if (!config?.ativo || !config.destinatario) return;
    const apiKey = Deno.env.get('RESEND_API_KEY') || '';
    const sender = Deno.env.get('RSVP_EMAIL_FROM') || '';
    if (!apiKey || !sender) {
      console.error('RSVP: e-mail ativado sem RESEND_API_KEY ou RSVP_EMAIL_FROM');
      return;
    }
    const evento = String(config.nome_evento || eventoId).slice(0,100);
    const nome = String(registro.nome || '').slice(0,90);
    const presente = Boolean(registro.presente);
    const pessoas = presente ? Number(registro.pessoas || 1) : 0;
    const resumo = acao === 'registrar' ? 'Nova confirmação recebida' : 'Resposta atualizada';
    const linhas = [
      resumo + ' — ' + evento, '',
      'Convidado: ' + nome,
      'Resposta: ' + (presente ? 'Vou participar' : 'Não poderei participar'),
      'Acompanhantes: ' + (presente ? Math.max(0, pessoas - 1) : 0),
      'Total de pessoas deste registro: ' + pessoas,
      'Atualizado em: ' + String(registro.atualizado_em || new Date().toISOString()),
      '',
      'Mensagem automática do Premium Invites Studio.'
    ];
    const body: Record<string, unknown> = {
      from: sender, to: [config.destinatario],
      subject: resumo + ' | ' + evento,
      text: linhas.join('\n')
    };
    if (config.anexar_lista_csv) {
      const arquivo = await exportCsvForEmail(eventoId);
      if (arquivo) {
        body.attachments = [{
          filename: 'lista-presenca-' + eventoId + '.csv',
          content: arquivo.base64,
          content_type: 'text/csv'
        }];
      } else {
        body.text += '\n\nA lista excede o limite para anexo automático. Use o painel privado.';
      }
    }
    const idempotency = await sha256(eventoId + ':' + acao + ':' + String(registro.id) + ':' + String(registro.atualizado_em));
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer ' + apiKey,
        'Content-Type': 'application/json',
        'Idempotency-Key': 'rsvp-' + idempotency
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(15000)
    });
    if (!response.ok) {
      console.error('RSVP: serviço de e-mail recusou envio (HTTP ' + response.status + ')');
    }
  } catch (err) {
    console.error('RSVP: notificação por e-mail falhou:', err instanceof Error ? err.message : String(err));
  }
}
function scheduleEmail(eventoId: string, registro: Record<string, unknown>, acao: 'registrar' | 'alterar') {
  const job = notifyEmail(eventoId, registro, acao);
  if (typeof EdgeRuntime !== 'undefined' && typeof EdgeRuntime.waitUntil === 'function') {
    EdgeRuntime.waitUntil(job);
  } else {
    // Fallback para execução local; não afeta o registro salvo.
    void job;
  }
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return fail('Método não permitido.', 405);
  if (!SUPABASE_URL || !SERVICE_KEY || !PUBLIC_KEY) return fail('Serviço ainda não configurado.', 503);
  try {
    const length = Number(req.headers.get('content-length') || 0);
    if (length > 4096) return fail('Requisição grande demais.', 413);
    const raw = await req.text();
    if (raw.length > 4096) return fail('Requisição grande demais.', 413);
    let body: Record<string, unknown>;
    try { body = JSON.parse(raw); }
    catch { return fail('JSON inválido.'); }
    if (!body || typeof body !== 'object' || Array.isArray(body)) return fail('Requisição inválida.');
    const { action, eventoId } = body;
    if (typeof action !== 'string' || !actionNames.has(action) ||
        typeof eventoId !== 'string' || !eventPattern.test(eventoId)) return fail('Ação ou evento inválido.');

    // Se o evento tem um link privado cadastrado, SOMENTE o link autoriza a lista.
    // O modo legado por e-mail continua existindo apenas para eventos sem link.
    if (action === 'listar') {
      const { data: privateLink, error: linkError } = await service
        .from('rsvp_links_painel').select('evento_id')
        .eq('evento_id', eventoId).maybeSingle();
      if (linkError) throw linkError;
      if (privateLink) {
        if (!(await authorizePrivatePanel(body.painelToken, eventoId)))
          return fail('Link privado inválido ou revogado.', 403);
      } else if (!(await authorizeOwner(req, eventoId))) {
        return fail('Acesso não autorizado à lista.', 403);
      }
      const { data: evento, error: eventError } = await service.from('rsvp_eventos')
        .select('evento_id').eq('evento_id', eventoId).maybeSingle();
      if (eventError) throw eventError;
      if (!evento) return fail('Evento não encontrado.', 404);
      const registros: Record<string, unknown>[] = [];
      for (let offset = 0; offset < 10000; offset += 500) {
        const { data: pagina, error } = await service.from('rsvp_confirmacoes')
          .select('nome,presente,pessoas,criado_em,atualizado_em')
          .eq('evento_id', eventoId).order('criado_em', { ascending: true })
          .order('id', { ascending: true }).range(offset, offset + 499);
        if (error) throw error;
        registros.push(...(pagina || []));
        if (!pagina || pagina.length < 500) break;
        if (offset + 500 >= 10000) return fail('Lista excede o limite de exportação.', 413);
      }
      return answer({ registros, atualizadoEm: new Date().toISOString() });
    }

    const { data: evento, error: eventError } = await service.from('rsvp_eventos')
      .select('evento_id,ativo,permitir_alterar,permitir_acompanhantes,max_acompanhantes')
      .eq('evento_id', eventoId).maybeSingle();
    if (eventError) throw eventError;
    if (!evento) return fail('Evento não configurado no Supabase.', 404);
    if (typeof body.token !== 'string' || !tokenPattern.test(body.token))
      return fail('Identificador da confirmação inválido.');
    if (!(await enforceRate(req, eventoId, action)))
      return fail('Muitas solicitações neste dispositivo/rede. Tente novamente mais tarde.', 429);

    const hash = await sha256(`${eventoId}:${body.token}`);
    const { data: existing, error: lookupError } = await service.from('rsvp_confirmacoes')
      .select('id,nome,presente,pessoas,criado_em,atualizado_em')
      .eq('evento_id', eventoId).eq('token_hash', hash).maybeSingle();
    if (lookupError) throw lookupError;
    if (action === 'consultar') return answer({ registro: toPublic(existing) });
    if (!evento.ativo) return fail('A confirmação de presença está encerrada.', 403);

    if (typeof body.presente !== 'boolean') return fail('Escolha Sim ou Não para sua presença.');
    const pessoas = validPeople(body.presente, body.pessoas, evento);
    if (pessoas === null) return fail('Quantidade de acompanhantes não permitida para este evento.');

    if (action === 'registrar') {
      if (existing) return answer({ registro: toPublic(existing), jaExistia: true });
      if (typeof body.nome !== 'string') return fail('Digite seu nome completo.');
      const nome = body.nome.normalize('NFKC').trim().replace(/\s+/g, ' ');
      if (nome.length < 2 || nome.length > 90 || /[\u0000-\u001f\u007f]/.test(nome))
        return fail('Nome inválido. Informe entre 2 e 90 caracteres.');
      const { data: saved, error } = await service.from('rsvp_confirmacoes')
        .insert({ evento_id: eventoId, token_hash: hash, nome, presente: body.presente, pessoas })
        .select('id,nome,presente,pessoas,criado_em,atualizado_em').single();
      if (error?.code === '23505') {
        // Em caso de clique duplo, o primeiro registro permanece íntegro.
        return fail('Você já possui uma confirmação neste navegador. Abra novamente para consultar.', 409);
      }
      if (error) throw error;
      scheduleEmail(eventoId, saved as Record<string, unknown>, 'registrar');
      return answer({ registro: toPublic(saved) }, 201);
    }

    if (action === 'alterar') {
      if (!existing) return fail('Não foi encontrada confirmação neste navegador.', 404);
      if (!evento.permitir_alterar) return fail('Este evento não permite alterar a resposta.', 403);
      if (existing.presente === body.presente && Number(existing.pessoas) === pessoas)
        return answer({ registro: toPublic(existing) });
      // Nome é imutável. A atualização só altera presença/quantidade.
      const { data: saved, error } = await service.from('rsvp_confirmacoes')
        .update({ presente: body.presente, pessoas, atualizado_em: new Date().toISOString() })
        .eq('id', existing.id).eq('evento_id', eventoId).eq('token_hash', hash)
        .select('id,nome,presente,pessoas,criado_em,atualizado_em').single();
      if (error) throw error;
      scheduleEmail(eventoId, saved as Record<string, unknown>, 'alterar');
      return answer({ registro: toPublic(saved) });
    }
    return fail('Ação desconhecida.');
  } catch (err) {
    console.error('RSVP:', err instanceof Error ? err.message : String(err));
    return fail('Não foi possível concluir a operação. Tente novamente.', 500);
  }
});