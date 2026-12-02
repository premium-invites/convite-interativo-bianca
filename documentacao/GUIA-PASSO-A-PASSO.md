# GUIA DEFINITIVO DE PRODUÇÃO — PREMIUM INVITES

Este é o roteiro que deve ser seguido para cada novo cliente. Guarde o ZIP MESTRE original intacto em seu computador. **Para cada cliente, faça uma cópia do ZIP, nunca trabalhe sobre o arquivo mestre original.**

## A) Novo convite, SEM álbum

**Novidade v1.3:** publique com **Settings → Pages → Deploy from a branch → main → /(root)**. O Jekyll gera o endereço absoluto da imagem de prévia automaticamente. Veja `documentacao/PREVIEW-WHATSAPP-v1.3.md`.


### 1. Receber e organizar os dados
- Nome exato da aniversariante, idade (XV), data e horário do evento (com fuso do local).
- Tema visual, cores, local e link correto do Google Maps.
- Número de WhatsApp para RSVP e mensagem.
- Quais telas/botões contratados: confirmação, mapa, manual, dress code, presentes, Pix, vídeo e contagem.
- Música e vídeo, quando contratados.
- Número do WhatsApp do estúdio para o botão Info.

### 2. Criar as artes (arquivos em assets/)
- `carta.webp`: arte de abertura vertical 9:16.
- `principal.webp`: página principal vertical 9:16.
- `manual.webp`: manual vertical 9:16 (se contratado).
- `dresscode.webp`: dress code vertical 9:16 (se contratado).
- `presentes.webp`: sugestões de presentes vertical 9:16 (se contratado).
- `info.webp`: pop-up de informação preferencialmente 3:4.
- `preview-whatsapp.jpg`: JPEG 1200 × 630 para envio como imagem no WhatsApp.
- Opcionais: `video.mp4` e `musica.mp3`.

**Sempre usar os MESMOS nomes.** Isso evita editar caminhos a cada cliente. Se não usar uma tela, deixe sua função como `false` no config; arquivos de exemplo podem permanecer sem aparecer.

### 3. Fazer cópia do modelo mestre
- Extraia uma cópia do ZIP mestre.
- Troque as artes em `assets/` pelas artes do cliente, mantendo os mesmos nomes e extensões.
- Deixe `index.html` inalterado.
- Se não vendeu álbum, pode deixar a pasta `album/` fora do repositório do cliente ou mantê-la SEM link/botão de acesso. Para evitar confusão, recomendamos não enviar a pasta quando não contratada.

### 4. Abrir e preencher `config.js` (raiz)
No Windows, clique com botão direito em `config.js` → Abrir com → Bloco de Notas ou VS Code.
Altere:
1. `nome`, `idade`, `dataEvento` e `local`.
2. `whatsapp.numero`, `whatsapp.mensagem`, `mapa`, `contatoStudio.numero`.
3. Os valores `true`/`false` em `funcionalidades` (Info sempre presente).
4. `tema` para combinar com a arte.
5. `principal.estiloBotoes`: **glass** se o código precisa desenhar botões; **invisivel** se os botões já estão desenhados dentro de `principal.webp`.
6. `principal.layout`: **automatico** para a grade Liquid Glass; **manual** para áreas que devem acompanhar a arte.
7. `pix.chave` e `pix.tela` apenas se vender função Pix.
8. `midia.volume` se houver música.

**Cuidado com aspas, vírgulas e chaves do arquivo JavaScript.** Substitua valores entre aspas, não apague a estrutura. `true` e `false` são sem aspas.

### 5. Editor visual dos botões
Abra o convite publicado com `?editor=1` no final. Por exemplo:
`https://premium-invites.github.io/convite-exemplo/?editor=1`
- Se quiser botões desenhados na imagem, configure primeiro `principal.estiloBotoes: "invisivel"` e `layout:"manual"`.
- Escolha a tela no editor (Principal, Manual, Dress code, Presentes, Info).
- Arraste as áreas e redimensione pelo quadrado amarelo; os valores são porcentagens da arte.
- Clique em **Copiar posições para config.js**.
- Cole o bloco `hotspots: {...},` sobre TODO o bloco `hotspots` antigo do `config.js`. Salve e publique novamente.
- Teste fora do editor. O editor não salva alterações no GitHub por conta própria.

### 6. Subir para o GitHub
- Crie um repositório por cliente (ou abra o repositório existente do convite).
- Envie `index.html`, `config.js` e a pasta `assets/` para a **RAIZ** do repositório.
- Confirme que `index.html` está na raiz, não dentro de uma subpasta.
- Vá em Settings → Pages → Build and deployment → Source: **Deploy from a branch**; selecione **main** e **/(root)**. O HTML é processado pelo Jekyll e inclui a prévia automática; não são necessárias Actions personalizadas.
- O endereço será `https://premium-invites.github.io/NOME-REAL-DO-REPOSITORIO/`.
- **Não é necessário escrever o nome do repositório em `index.html` nem em `config.js`.**

### 7. Testar tudo
- Carta abre por toque.
- Vídeo (se usado) inicia e termina; opção Pular Vídeo funciona.
- Música (se usada) ativa depois do gesto do usuário e pausa normalmente.
- Confirmação abre WhatsApp correto com a mensagem certa.
- Localização abre Google Maps correto.
- Manual, dress code e presentes têm botões de voltar clicáveis.
- Pix copia a chave correta.
- Pop-up Info abre, fecha e abre WhatsApp do estúdio.
- Contador (se usado) utiliza a data/hora certa.
- Visualização no celular e nos navegadores Android/iPhone.

## B) Cliente COM álbum

### 8. Copiar pasta `album/`
- Copie a pasta inteira `album/` do ZIP mestre para a raiz do MESMO repositório do convite.
- Troque **somente** `album/assets/moldura.png` por sua moldura transparente 1080 × 1920, 9:16.
- Nunca coloque uma foto preenchida na moldura; o centro deve ter canal alpha transparente.
- **Não edite `album/index.html`.**

### 9. Preencher `album/config.js`
Edite apenas:
- `eventoId`: identificador exclusivo, minúsculo, sem acentos, sem espaços (ex.: `maria-eduarda-2027`).
- `evento.titulo`, `evento.subtitulo`, `evento.chamada`.
- `tema`: cores da festa.
- Opcional: `qualidadeWebp`, `limiteOriginalMB` e `imagensPorPagina`.
Mantenha `supabaseUrl`, `supabaseKey`, `bucket` e `bucketOriginais` do projeto Premium Invites.
Não coloque chaves secretas no navegador.

### 10. Criar permissões de TESTE no Supabase
- Entre em https://supabase.com/dashboard/project/fzmwqtfcjxqmblraoxoc/sql
- SQL Editor → New query.
- Abra o arquivo `supabase/CRIAR-ALBUM-TESTE.sql`.
- Substitua **somente** `v_evento := 'cliente-exemplo-2027'` pelo mesmo `eventoId` de `album/config.js`.
- Copie o SQL completo e clique em Run.
- O script verifica os buckets e cria quatro políticas por evento, sem alterar outras festas.
- As pastas `framed`, `thumbs` e `original` aparecem quando forem recebidas as primeiras fotos.

### 11. Adicionar link do álbum ao convite (se contratado)
No `config.js` da raiz, altere:
```
album: {
  ativo: true,
  link: "album/"
},
```
O link do álbum terá o formato:
`https://premium-invites.github.io/NOME-REAL-DO-REPOSITORIO/album/`

### 12. Testes técnicos do álbum
- Abra o link do álbum no celular e envie **somente fotografia fictícia**.
- Veja se apareceu na galeria com a moldura certa.
- Veja se o contador aumentou e se a faixa animada aparece em 9:16.
- Confira no Supabase:
  - `fotos-eventos/ID-DO-EVENTO/framed/` → foto com moldura.
  - `fotos-eventos/ID-DO-EVENTO/thumbs/` → miniatura.
  - `originais-eventos/ID-DO-EVENTO/original/` → foto sem moldura.
  - Tabela `public.fotos` → coluna `evento_id` igual ao identificador.
- As fotos originais NÃO devem estar em um bucket público.

### 13. Limpar as fotografias de teste
- No Table Editor, filtre **somente** o `evento_id` desejado na tabela `fotos` e anote `arquivo` e `arquivo_original`.
- No Storage, use a interface **Delete** para excluir os arquivos correspondentes nos buckets `fotos-eventos` e `originais-eventos`. Exclua também as miniaturas da pasta `thumbs` com mesmo nome-base.
- Só então remova os registros do evento na tabela `public.fotos`.
- Nunca execute `DELETE FROM storage.objects` para limpar arquivos: isso não remove o objeto real do Storage.

### 14. QR Code
- Use o link EXATO terminado em `/album/`.
- No Canva, gere ou importe um QR Code e coloque em uma plaquinha 10 × 15 cm no tema da festa.
- Garanta margem branca de segurança ao redor do QR Code e teste antes de imprimir.
- **Não divulgue o QR Code para convidados reais enquanto o álbum utilizar permissões de TESTE.**

## C) Entrega comercial: ainda é necessária uma etapa de segurança

A arquitetura atual é compatível com os álbuns V6 já usados para teste, mas ainda **não** dispõe de autenticação, controle de abuso e privacidade real da galeria. Antes de oferecer a convidados reais, implemente e valide uma arquitetura de produção com autorização de acesso por evento, armazenamento privado das imagens e moderação. Desligar `modoTeste` ou tirar a faixa amarela NÃO muda as permissões do Supabase.

## Prévia WhatsApp

Na v1.3, a imagem `assets/preview-whatsapp.jpg` (JPEG 1200 × 630) é referenciada no HTML gerado pelo **Jekyll do GitHub Pages**, com Source = **Deploy from a branch**. O endereço do repositório vem do GitHub Pages, sem necessidade de editar `index.html`. Consulte `documentacao/PREVIEW-WHATSAPP-v1.3.md`.
