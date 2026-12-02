# PREMIUM INVITES STUDIO — MASTER v1.4.1 (RSVP + áudio iPhone)

**Esta versão foi criada a partir dos cinco arquivos originais v1.3 enviados nesta conversa.**
Ela preserva a engine do convite, a edição de hotspots em `?editor=1` e o preview automático do WhatsApp via Jekyll, acrescentando uma confirmação opcional de presença com lista no Supabase.

## Escolha do modo: uma linha no `config.js`

```js
confirmacao: {
  usarListaSupabase: false, // WhatsApp (padrão, não precisa de Supabase)
  // ...ou true para abrir o formulário com lista no Supabase
}
```

- **`false`**: o botão **Confirmar presença** continua indo para o WhatsApp configurado em `whatsapp`.
- **`true`**: o mesmo botão abre um formulário no tema do convite. O visitante cadastra nome e resposta; ao retornar no mesmo navegador, visualiza seu registro e pode alterar **apenas** Sim/Não, conforme a configuração e as regras do evento no banco.
- A cliente utiliza `painel-confirmacoes.html` e entra com link de autenticação por e-mail para consultar e baixar a lista. Exportações **Excel (.xlsx)** e **CSV**.

**Primeiro acesso:** quando `true`, você precisa instalar a estrutura SQL e a Edge Function no Supabase e configurar o `eventoId`, a URL e a chave **pública** no `config.js`. Trocar apenas o booleano sem preparar o banco não ativa o serviço.

## Conteúdo do ZIP

| Caminho | Para que serve |
|---|---|
| `index.html` | Engine original v1.3 com encaminhamento do botão Confirmar para o RSVP/WhatsApp |
| `config.js` | Parâmetros do convite e do RSVP (`true`/`false`) |
| `_config.yml` | Configuração Jekyll original, preservada |
| `rsvp.js` | Formulário e reconhecimento do navegador |
| `rsvp.css` | Estilo da janela RSVP com cores do tema |
| `painel-confirmacoes.html` | Painel privado da cliente, busca e download Excel/CSV |
| `supabase/sql/01-estrutura-rsvp.sql` | Tabelas, RLS e limite de acesso |
| `supabase/sql/02-configurar-evento-exemplo.sql` | Modelo para cadastrar evento e e-mail autorizado |
| `supabase/functions/rsvp/index.ts` | Backend de registro, consulta individual, alteração e painel |
| `supabase/config.toml` | Configuração para Edge Function (verify_jwt=false) |
| `documentacao/RSVP-INSTALACAO.md` | Guia completo de instalação e testes |
| `documentacao/RSVP-SEGURANCA-E-LIMITES.md` | Limites reais do reconhecimento por navegador |
| `documentacao/AUDIO-IPHONE.md` | Orientações de formato real, conversão, teste e limitações do Safari/Brave |
| `tests/verificar-audio.py` | Valida o cabeçalho e extensão do áudio quando você adicionar `assets/` |
| `VERSAO.json` | Identificação da versão |

**As pastas `assets/` e `album/` não foram enviadas por você neste pedido** e, portanto, não estão incluídas neste ZIP. Mantenha essas pastas do seu Master completo. **Não substitua uma página `index.html` já personalizada de um cliente sem revisar as diferenças.**

## Música no iPhone (corrigido nesta versão)

- O toque na carta solicita **música e vídeo na mesma interação**, sem esperar a música terminar de carregar para abrir o convite.
- Se o navegador bloquear a música, o convidado verá **“🎵 Toque para ouvir a música”** e poderá ativá-la manualmente. Pausar a música não interrompe o vídeo.
- O caminho de exemplo no `config.js` agora é `assets/musica.m4a`, mas **o arquivo não está neste ZIP**. Coloque ali um **M4A real com AAC-LC**, ou altere o caminho para um **MP3 realmente codificado em MP3**.
- Apenas trocar a extensão do arquivo não converte o áudio. Consulte `documentacao/AUDIO-IPHONE.md` antes de publicar.
- Isso não garante reprodução em todos os dispositivos; é necessário testar no **Safari e Brave de um iPhone real**.

## Ordem de instalação

1. Extraia o ZIP no computador e revise os novos arquivos.
2. Faça backup do Master anterior. Junte os arquivos da versão v1.4.1 às pastas `assets/` e `album/` que você já possui.
3. Leia `documentacao/RSVP-INSTALACAO.md` para preparar o banco e a função no Supabase; não aplique SQL às cegas.
4. No `config.js`, informe a URL e a chave **publishable** do seu projeto, além de um `eventoId` exclusivo para a festa.
5. Defina `usarListaSupabase: true` no convite que utilizará lista; use `false` para WhatsApp.
6. Publique o site com **GitHub Pages → Deploy from a branch → main → /(root)**, usando Jekyll (sem `.nojekyll`).
7. Teste a confirmação no navegador, a alteração de resposta, o login da cliente e a exportação em dispositivos reais.

## O que foi preservado

- Cabeçalho Jekyll com `og:image`, `og:url`, `twitter:card`, e imagem WhatsApp **1200 × 630 JPEG**.
- Editor de áreas `?editor=1`, posições e aparências de botões.
- Música e vídeo: correção da inicialização no primeiro toque, fallback de áudio para iPhone e caminho M4A recomendado; Info, Pix, presentes, manual e demais botões preservados.
- O suporte do álbum/Supabase de fotografias existente permanece **independente** do RSVP.

## Avisos de segurança e operação

- **Nunca** coloque `service_role`, `sb_secret_...` ou qualquer segredo no `config.js`, HTML, repositório público ou URL.
- O painel exige autenticação **e** um e-mail autorizado especificamente para o evento no banco.
- O token do convidado é aleatório e fica apenas no `localStorage`; no banco fica somente seu hash.
- O controle é **por navegador/perfil**, não garante uma confirmação por pessoa em múltiplos navegadores/dispositivos.
- O banco é a autoridade para `permitir_alterar` e `max_acompanhantes`. Configurações de interface no JS devem corresponder ao SQL do evento.
- Testes de sintaxe e estrutura podem ser feitos localmente, mas **a integração real só estará validada depois do deploy/teste no Supabase e GitHub Pages**.

**Sem publicações automáticas:** este pacote é somente para download e revisão antes de você subir ao GitHub.
