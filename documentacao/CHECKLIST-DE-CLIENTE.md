# Checklist para cada cliente

## Cadastro
- [ ] Nome da cliente, idade, data, horário, fuso e local
- [ ] Número de RSVP e mensagem do WhatsApp
- [ ] URL do Google Maps verificada
- [ ] Música e vídeo, quando contratados
- [ ] Funcionalidades contratadas e chave Pix (se aplicável)

## Artes
- [ ] `assets/carta.webp` (9:16)
- [ ] `assets/principal.webp` (9:16)
- [ ] `assets/manual.webp` (se houver)
- [ ] `assets/dresscode.webp` (se houver)
- [ ] `assets/presentes.webp` (se houver)
- [ ] `assets/info.webp` (3:4) — SEMPRE
- [ ] `assets/preview-whatsapp.jpg` (1200 × 630)
- [ ] `assets/video.mp4` e `assets/musica.mp3` (opcionais)

## Convite
- [ ] Cópia do modelo mestre, sem editar `index.html`
- [ ] `config.js` preenchido e validado
- [ ] Hotspots conferidos com `?editor=1`, se necessário
- [ ] Página inicial, botões, Info, links, música e vídeo testados
- [ ] GitHub Pages funcionando no link do cliente

## Álbum (somente se contratado)
- [ ] `album/index.html` original do modelo mestre
- [ ] `album/config.js` com eventoId exclusivo
- [ ] `album/assets/moldura.png` 1080 × 1920 com centro transparente
- [ ] SQL de TESTE executado, com o mesmo eventoId do config
- [ ] Upload de imagem fictícia testado em Android/iPhone
- [ ] Foto com moldura, original privada e miniatura conferidos no Supabase
- [ ] Fotos de teste removidas corretamente
- [ ] Segurança de produção implementada ANTES de entregar a convidados reais
- [ ] QR Code direciona ao link `/album/` e foi escaneado em celular

## Entrega
- [ ] Conferência final com a cliente
- [ ] Link e instruções de utilização
- [ ] Backup dos arquivos do convite e da moldura
- [ ] Verificação dos dados de terceiros e do consentimento para fotos
