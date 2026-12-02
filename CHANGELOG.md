# Histórico — Premium Invites Studio

## v1.4.1 — Correção de música para iPhone (sobre v1.4.0)

- Detectado que a v1.4 não incluía a correção da Nicole: ela tentava usar `assets/musica.mp3` sem verificar a extensão real.
- A engine agora aciona `music.play()` e `video.play()` **no mesmo toque** da carta, sem aguardar a Promise da música; falha de áudio nunca bloqueia a abertura.
- Vídeo continua inline no iOS, e `videoMudo: true` permanece recomendado para não competir com a música.
- Botão de ativação manual de áudio aparece se a reprodução falhar; controle de pausar/retomar preservado.
- `config.js` passa a recomendar `assets/musica.m4a`, **desde que o arquivo seja um M4A AAC-LC real**. O ZIP não contém a música.
- Adicionados guia de áudio iPhone e verificador simples de cabeçalho/arquivo.
- Módulo RSVP, painel privado, SQL, Edge Function, editor `?editor=1` e Jekyll Open Graph mantidos.

## v1.4.0 — RSVP por lista Supabase


- `config.js`: adicionada seção `confirmacao`, com `usarListaSupabase: false/true`.
- `index.html`: o botão de confirmação agora alterna entre WhatsApp e `window.PremiumRSVP.open()`; a engine e o editor permanecem.
- `rsvp.js` + `rsvp.css`: formulário no estilo do convite, token por navegador/evento, consulta e edição da resposta, sem permitir segundo nome no mesmo token.
- `painel-confirmacoes.html`: autenticação de cliente por e-mail, listagem, filtros, totais e download `.xlsx` ou `.csv`.
- `supabase/`: estrutura SQL isolada, RLS sem consultas públicas, controle de solicitações, whitelist de e-mails autorizados e Edge Function.
- README, instalação, segurança, versão e testes atualizados.
- Mantida a geração do preview por GitHub Pages/Jekyll da versão v1.3.

**Não incluído no ZIP:** artes da pasta `assets/` ou álbum V6, pois não foram anexados nesta atualização.
**Não realizado:** deploy do Supabase, integração com evento real, publicação em GitHub Pages e teste real em celular.
