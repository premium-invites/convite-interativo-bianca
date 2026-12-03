/* ===========================================================================
   PREMIUM INVITES STUDIO — CONFIG.JS MESTRE v1.4 — EDITOR + PREVIEW + RSVP SUPABASE
   PARA NOVO CLIENTE: edite SOMENTE este config.js e substitua as artes.
   NÃO precisa editar o index.html e NÃO coloque nome do repositório aqui.

   Passos rápidos:
   1) Dados, links e WhatsApp.
   2) Ativar/desativar telas em funcionalidades.
   3) Trocar os arquivos da pasta assets/ (mesmos nomes).
   4) Se os botões já estiverem desenhados na arte, use estilo "invisivel".
   5) Para ajustar POSIÇÕES e APARÊNCIA, abra o site com ?editor=1.
   6) No editor, use "Somente área de clique" para botões já desenhados na arte.
   7) Copie os dois blocos (hotspots e aparenciaBotoes) gerados pelo editor.
   8) WhatsApp: troque assets/preview-whatsapp.jpg (JPEG 1200x630).
      Publicando por GitHub Pages (Deploy from a branch), as tags são geradas pelo Jekyll.
      O endereço do repositório é detectado automaticamente; não edite o index.html.
   =========================================================================== */
window.CONFIG = {
  // 1. IDENTIDADE DO EVENTO
  nome: "Bianca",
  idade: "XV",
  dataEvento: "2027-03-05T19:30:00-03:00", // ISO com fuso do local do evento
  local: "Nome do espaço",

  // 2. CONTATOS E LINKS (substituir os exemplos, não reutilizar dados de clientes)
  whatsapp: {
    numero: "", // DDI + DDD + número, APENAS DÍGITOS, ex.: 5588999999999
    mensagem: "Olá! Gostaria de confirmar minha presença."
  },
  mapa: "https://www.google.com/maps/place/Recanto+Alicy+Eventos/@-25.5468157,-49.1145977,17z/data=!3m1!4b1!4m6!3m5!1s0x94dce3e14dfd943b:0x8294e83a6c4a92b4!8m2!3d-25.5468157!4d-49.1145977!16s%2Fg%2F11y44j0znt?hl=pt-BR&entry=ttu&g_ep=EgoyMDI2MTEyMy4wIKXMDSoASAFQAw%3D%3D", // URL completa do Google Maps
  contatoStudio: {
    numero: "+5588988692212", // WhatsApp do estúdio para o pop-up Info
    mensagem: "Olá! vim pelo convite da Bianca e gostaria de conhecer os convites da Premium Invites."
  },
  album: {
    ativo: false, // true APENAS quando o álbum tiver sido contratado
    link: "album/" // caminho relativo: funciona em qualquer repositório GitHub Pages
  },

  // 3. RSVP: alterne sem editar o index.html
  // false = confirmação tradicional por WhatsApp; true = formulário e lista Supabase.
  // Os dados do banco e a autorização da cliente são configurados separadamente
  // no Supabase (consulte documentacao/RSVP-INSTALACAO.md).
  
confirmacao: {
  usarListaSupabase: true,

  eventoId: "convite-bianca-05-03",

  supabaseUrl: "https://fzmwqtfcjxqmblraoxoc.supabase.co",

  supabasePublishableKey: "sb_publishable_jahCYyiTSKOCXw9vhEwfkA_oizjGWw5",

  funcao: "rsvp",
  painel: "painel-confirmacoes.html",

  reconhecerNavegador: true,
  bloquearNovoCadastro: true,
  permitirAlterarResposta: true,
  permitirEditarNome: false,

  permitirAcompanhantes: true,
  maxAcompanhantes: 20
},

  // 4. ATIVAR OU DESATIVAR FUNÇÕES
  // INFO é SEMPRE ATIVO por padrão e não precisa estar aqui.
  funcionalidades: {
    carta: true,
    video: true,       // requer assets/video.mp4
    musica: true,      // requer assets/musica.m4a ou MP3 real (ver AUDIO-IPHONE.md)
    confirmar: true,
    localizacao: true,
    manual: false,
    dresscode: true,
    presentes: false,
    contagem: false,
    pix: false
  },

  // 5. ARQUIVOS DAS ARTES (troque-os preservando os nomes para facilitar)
  artes: {
    carta: "assets/carta.webp",
    principal: "assets/principal.webp",
    manual: "assets/manual.webp",
    dresscode: "assets/dresscode.webp",
    presentes: "assets/presentes.webp",
    info: "assets/info.webp",
    // IMPORTANTE iPhone: o formato do arquivo deve corresponder à extensão.
    // Padrão recomendado: AAC-LC em contêiner M4A. MP3 real também funciona.
    // NUNCA renomear um M4A para .mp3 nem o contrário sem verificar o formato.
    musica: "assets/musica.mp3",
    video: "assets/video.mp4",
    previewWhatsApp: "assets/preview-whatsapp.jpg" // arquivo para compartilhar como imagem
  },

  // PRÉVIA DO WHATSAPP: o Jekyll do GitHub Pages prepara as metatags
  // no HTML publicado, sem Actions ou configurações extras por cliente.
  // Nome técnico da imagem: assets/preview-whatsapp.jpg (1200x630 JPEG).
  // O título da prévia usa o NOME DO REPOSITÓRIO e a descrição é padronizada.
  // Nome, WhatsApp e links do convite continuam neste config.js.

  // 6. APARÊNCIA — APENAS CORES E EFEITOS, ARTES SÃO LIVRES
  tema: {
    corFundo: "#0d1b35",
    corDestaque: "#d4adce",
    corTexto: "#ffffff",
    vidro: "rgba(255,255,255,.17)",
    bordaVidro: "rgba(255,255,255,.55)"
  },
  principal: {
    // "invisivel" = áreas clicáveis sobre botões desenhados na própria arte.
    // "glass" = mostra botões Liquid Glass gerados pelo index.html.
    estiloBotoes: "invisivel", // padrão do MASTER: botões já desenhados na arte
    // "automatico" organiza 3, 4 ou 5 botões; "manual" usa posições abaixo.
    layout: "manual", // obrigatório para posições arrastadas no ?editor=1
    mostrarRotulos: true,
    tamanhoGlass: 23, // % de largura; sempre quadrado visual
    topoGlass: 61,    // % de altura onde começa o grupo de botões
    infoEstilo: "invisivel" // botão i continua CLICÁVEL, mas só a arte é visível
  },

  // 7. CONTAGEM REGRESSIVA
  contagem: {
    textoFinal: "A festa começou!",
    corTexto: "#ffffff"
  },

  // 8. PIX (botão em tela de presentes ou na página principal)
  pix: {
    chave: "", // somente se funcionalidade pix estiver ativa
    tela: "presentes", // "presentes" ou "principal"
    texto: "Copiar chave Pix"
  },

  // 9. MÚSICA E VÍDEO
  midia: {
    volume: 0.5,
    videoMudo: true,  // recomendado: a trilha é a música acima, não o áudio do vídeo
    mostrarPularVideo: true
  },

  // 10. ÁREAS CLICÁVEIS - PORCENTAGEM DE 0 a 100 DA ARTE 9:16
  // Com layout automático, as posições principais são geradas conforme as
  // funcionalidades ativas. Com layout manual, vale o que está abaixo.
  // O editor ?editor=1 permite ARRASTAR e REDIMENSIONAR, depois COPIAR O CÓDIGO.
  // Nenhuma destas posições precisa ser alterada para os botões Glass automáticos.
  hotspots: {
  "confirm": {
    "left": 14.09,
    "top": 60.93,
    "width": 18.67,
    "height": 10.5
  },
  "map": {
    "left": 40.28,
    "top": 60.93,
    "width": 18.29,
    "height": 10.5
  },
  "gift": {
    "left": 68,
    "top": 62,
    "width": 24,
    "height": 13.5
  },
  "dress": {
    "left": 66.78,
    "top": 60.94,
    "width": 18.67,
    "height": 10.82
  },
  "manual": {
    "left": 53,
    "top": 77,
    "width": 24,
    "height": 13.5
  },
  "info": {
    "left": 43.43,
    "top": 79.01,
    "width": 12,
    "height": 6.75
  },
  "album": {
    "left": 38,
    "top": 80,
    "width": 24,
    "height": 13.5
  },
  "pix": {
    "left": 23,
    "top": 80,
    "width": 54,
    "height": 7
  },
  "voltarManual": {
    "left": 22,
    "top": 88,
    "width": 56,
    "height": 7
  },
  "voltarDress": {
    "left": 29.61,
    "top": 90.03,
    "width": 40.01,
    "height": 5.39
  },
  "voltarPresentes": {
    "left": 22,
    "top": 88,
    "width": 56,
    "height": 7
  },
  "contatoInfo": {
    "left": 39,
    "top": 70.09,
    "width": 52.39,
    "height": 8.75
  },
  "fecharInfo": {
    "left": 84,
    "top": 3,
    "width": 12,
    "height": 9
  },
  "contador": {
    "left": 20,
    "top": 46,
    "width": 60,
    "height": 9
  }
},

  // 11. COMO APARECEM BOTÕES DENTRO DAS ARTES (Voltar/Pix/Contato)
  // Se a arte já tiver "Voltar" desenhado, deixe falso.
  botoesNasArtes: {
    mostrarVoltar: false,
    mostrarPix: false,
    mostrarContatoInfo: false,
    mostrarFecharInfo: false
  },

  // 12. VISUAL INDIVIDUAL DE CADA BOTÃO (NÃO DESATIVA O CLIQUE)
  // "invisivel" = área clicável transparente sobre o botão pintado na arte.
  // "glass" = o navegador desenha o botão com efeito Liquid Glass.
  // "utilitario" = botão simples visível (bom para "Voltar" e "Copiar Pix").
  // Você pode alterar cada valor AQUI ou pelo editor ?editor=1.
  aparenciaBotoes: {
  "confirm": "invisivel",
  "map": "invisivel",
  "gift": "invisivel",
  "dress": "invisivel",
  "manual": "invisivel",
  "album": "invisivel",
  "info": "invisivel",
  "pix": "invisivel",
  "voltarManual": "invisivel",
  "voltarDress": "invisivel",
  "voltarPresentes": "invisivel",
  "contatoInfo": "invisivel",
  "fecharInfo": "glass"
},

  // 13. TEXTOS
  textos: {
    abrir: "Toque para abrir",
    confirmar: "Confirmar presença",
    localizacao: "Localização",
    manual: "Manual do convidado",
    dresscode: "Dress code",
    presentes: "Presentes",
    album: "Álbum digital",
    info: "Informações",
    voltar: "Voltar",
    pularVideo: "Pular vídeo"
  }
};
