# GUIA DE INSTALAÇÃO — CONFIRMAÇÃO DE PRESENÇA V1.4

## 1. Antes de começar

Esta alteração é **opcional**. Se `confirmacao.usarListaSupabase` estiver `false`, os convites mantêm a confirmação por WhatsApp, mesmo que os módulos de RSVP estejam presentes no repositório.

Faça backup do Master v1.3 e mantenha as pastas `assets/` e `album/` que não acompanham este ZIP. Não use configurações fictícias em uma festa real.

## 2. Preparar o Supabase (uma única vez)

No projeto Supabase existente, abra **SQL Editor** e execute `supabase/sql/01-estrutura-rsvp.sql`.

O script cria apenas as tabelas novas:

- `public.rsvp_eventos` — identificação do evento e regras.
- `public.rsvp_confirmacoes` — nome, presença, pessoas e identificador hash.
- `public.rsvp_admin_emails` — e-mails autorizados a acessar cada lista.
- `rsvp_privado.rsvp_limites` — controle de excesso de solicitações.

As tabelas usam RLS e **não têm acesso de leitura público**. O banco existente de fotografias não é alterado.

Verifique se o SQL terminou sem erro. Não crie políticas de `SELECT` anônimas para as tabelas RSVP.

## 3. Disponibilizar a Edge Function (uma única vez)

A função está em `supabase/functions/rsvp/index.ts`. Publique como **`rsvp`** no mesmo projeto Supabase. Se usa a CLI, mantenha o bloco correspondente no `supabase/config.toml` do projeto. Se publica pelo Dashboard, ajuste a configuração da função **Verify JWT = desativado**.

**Por quê?** A própria função verifica o acesso:

- Os convidados enviam seu token de navegador sem login.
- A cliente envia um JWT de Supabase Auth e precisa ter o e-mail autorizado para o evento.

O Supabase deve fornecer às funções as variáveis `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEYS` e `SUPABASE_SECRET_KEYS` (ou suas equivalentes legadas). Confirme os nomes disponíveis em **Edge Functions → Secrets**. **Nunca** copie a chave secreta para o site estático.

Verifique os logs da função, se houver erro. Sem essa função, o formulário não consegue salvar confirmações.

## 4. Cadastrar um novo aniversário

Copie `supabase/sql/02-configurar-evento-exemplo.sql`, altere:

- `evento-exemplo-2027` para um ID exclusivo: `nome-da-festa-2027`.
- `cliente@exemplo.com` para o **e-mail real da cliente**.
- `permitir_alterar` para `true` ou `false`.
- `permitir_acompanhantes` para `true` ou `false`.
- `max_acompanhantes` para o máximo **adicional** por convidado (0 a 20).

Execute o SQL editado. Para uma segunda festa, crie **outro eventoId e outra autorização**, sem misturar dados.

## 5. Preencher o config.js

Exemplo:

```js
confirmacao: {
  usarListaSupabase: true,           // true = lista, false = WhatsApp
  eventoId: "evento-exemplo-2027",  // substituir pelo ID exato cadastrado
  supabaseUrl: "https://SEU-PROJETO.supabase.co",
  supabasePublishableKey: "sb_publishable_SUA_CHAVE_PUBLICA",
  funcao: "rsvp",
  painel: "painel-confirmacoes.html",
  reconhecerNavegador: true,
  bloquearNovoCadastro: true,
  permitirAlterarResposta: true,
  permitirEditarNome: false,
  permitirAcompanhantes: false,
  maxAcompanhantes: 0
}
```

A URL e a chave pública do **mesmo projeto Supabase** podem ser reutilizadas entre os convites. O `eventoId` deve ser exclusivo e estar cadastrado no banco para cada festa.

**Importante:** o banco controla realmente os limites de acompanhantes e a permissão de alteração. Quando você mudar essas opções no `config.js`, mantenha `public.rsvp_eventos` sincronizado; mudar apenas a interface não altera as políticas do servidor.

## 6. Permitir login por e-mail do painel

Em **Supabase → Authentication → URL Configuration**, adicione o URL final do painel entre os redirects autorizados:

`https://premium-invites.github.io/NOME-DO-REPOSITORIO/painel-confirmacoes.html`

A cliente abre esse endereço, informa o mesmo e-mail cadastrado em `rsvp_admin_emails`, recebe um link e entra no painel. Supabase Auth precisa estar configurado para enviar e-mails; dependendo do volume, será necessário configurar um SMTP próprio.

Sem e-mail autorizado, a função `listar` responde `403` — mesmo que o usuário tenha criado conta no Supabase Auth.

## 7. Testes obrigatórios antes de entregar

- [ ] Com `usarListaSupabase: false`, o botão abre WhatsApp normalmente.
- [ ] Com `usarListaSupabase: true`, o botão abre o formulário no tema do convite.
- [ ] Em navegador limpo, a pessoa cadastra nome e responde Sim.
- [ ] Fechar e reabrir o convite no **mesmo navegador** mostra nome e resposta existentes.
- [ ] Reabrir não permite cadastrar outro nome com o mesmo identificador.
- [ ] Mudar de Sim para Não atualiza o registro sem duplicar linha.
- [ ] Mudar de Não para Sim funciona igualmente.
- [ ] Se `permitir_alterar=false` no banco, o servidor rejeita alterações.
- [ ] Acesso sem autenticação NÃO consegue listar todos os convidados.
- [ ] Login com e-mail não autorizado NÃO consegue visualizar lista.
- [ ] Login com e-mail autorizado consegue consultar, atualizar e baixar XLSX e CSV.
- [ ] A soma de pessoas confirmadas considera acompanhantes válidos.
- [ ] Prévia WhatsApp e `?editor=1` continuam funcionando.
- [ ] Testar no iPhone (Safari e Brave), Android e computador.

## 8. Download da lista pela cliente

O painel disponibiliza:

- **Excel (.xlsx)** quando a biblioteca ExcelJS carregar (necessita internet).
- **CSV** UTF-8 como alternativa, também abre em Excel e Google Sheets.

Os botões **Baixar Excel** e **Baixar CSV** fazem **uma nova consulta ao Supabase antes da exportação**, para incluir as respostas mais recentes. O botão **Atualizar lista** também atualiza os dados na tela.

## 9. Privacidade e encerramento

Nomes e respostas são dados pessoais. Inclua no seu processo uma informação clara sobre a finalidade da coleta, quem terá acesso, prazo de retenção e canal de atendimento. Ao terminar a festa, desative novas confirmações (`rsvp_eventos.ativo=false`) e defina a data de exclusão dos dados com a cliente.

## 10. Problemas comuns

- **"Evento não configurado":** confira `confirmacao.eventoId` e `rsvp_eventos.evento_id`.
- **"Modo lista não configurado":** preencha URL HTTPS e chave pública do Supabase no `config.js`.
- **HTTP 401/403 no painel:** confira login por Auth, e-mail autorizado, redirecionamento e token.
- **Erro de CORS/JWT:** confira que a Edge Function foi implantada com `verify_jwt=false`; a função faz as verificações necessárias.
- **"Muitas solicitações":** proteção de abuso atingida para a rede de origem.
- **"Erro de rede":** abra o console, confirme que a função foi publicada e que não houve bloqueio da conexão.
- **XLSX não disponível:** use CSV e confira o carregamento do CDN do ExcelJS.

**Nada foi publicado no GitHub ou Supabase automaticamente por este ZIP.**
