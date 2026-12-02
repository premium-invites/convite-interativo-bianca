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

    // Consultas completas só podem acontecer APÓS autenticação e autorização.
    if (action === 'listar') {
      if (!(await authorizeOwner(req, eventoId))) return fail('Acesso não autorizado à lista.', 403);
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
        .select('nome,presente,pessoas,criado_em,atualizado_em').single();
      if (error?.code === '23505') {
        // Em caso de clique duplo, o primeiro registro permanece íntegro.
        return fail('Você já possui uma confirmação neste navegador. Abra novamente para consultar.', 409);
      }
      if (error) throw error;
      return answer({ registro: toPublic(saved) }, 201);
    }

    if (action === 'alterar') {
      if (!existing) return fail('Não foi encontrada confirmação neste navegador.', 404);
      if (!evento.permitir_alterar) return fail('Este evento não permite alterar a resposta.', 403);
      // Nome é imutável. A atualização só altera presença/quantidade.
      const { data: saved, error } = await service.from('rsvp_confirmacoes')
        .update({ presente: body.presente, pessoas, atualizado_em: new Date().toISOString() })
        .eq('id', existing.id).eq('evento_id', eventoId).eq('token_hash', hash)
        .select('nome,presente,pessoas,criado_em,atualizado_em').single();
      if (error) throw error;
      return answer({ registro: toPublic(saved) });
    }
    return fail('Ação desconhecida.');
  } catch (err) {
    console.error('RSVP:', err instanceof Error ? err.message : String(err));
    return fail('Não foi possível concluir a operação. Tente novamente.', 500);
  }
});
