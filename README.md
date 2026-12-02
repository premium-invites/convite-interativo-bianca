# PREMIUM INVITES STUDIO — MASTER v1.3

**Correção estrutural do preview para os repositórios publicados pelo GitHub Pages (Deploy from a branch).**

## Por que mudou?

A versão v1.2 usava `.github/workflows/publicar-pages.yml` e uma Action. Alguns repositórios foram enviados sem a pasta `.github`, então o HTML foi publicado sem as tags `og:image` e `og:url` e o WhatsApp não encontrava a imagem.

Na v1.3 o próprio **GitHub Pages (Jekyll)** substitui `{{ site.url }}` e `{{ site.baseurl }}` no `index.html` durante a publicação. Isso produz URLs absolutas para a imagem a partir do repositório: você **não edita o index.html** nem precisa de GitHub Actions. Esta solução **exige** publicar por `Deploy from a branch` com Jekyll ativado; não funciona para páginas servidas sem processamento Jekyll ou com `.nojekyll`.

## Fluxo para CADA novo convite

1. Crie um novo repositório público na conta `premium-invites` (exemplo: `convite-interativo-maria-clara`).
2. Extraia o ZIP e envie **o conteúdo de dentro da pasta Master**, não a pasta pai inteira. A raiz do novo repositório precisa conter diretamente `index.html`, `config.js`, `_config.yml`, `assets/`.
3. Abra o `config.js`, mude os dados da cliente, links e posições. Não há nome de repositório no config.
4. Troque as artes em `assets/`, especialmente `assets/preview-whatsapp.jpg` com **JPEG real de 1200 × 630 px** (a extensão precisa continuar `.jpg`).
5. **Settings > Pages > Build and deployment > Source = Deploy from a branch**; Branch = `main`; Folder = `/(root)`; Save. Não use GitHub Actions para esta versão.
6. Aguarde a publicação aparecer como concluída nas ações de Pages do GitHub (o build pode levar alguns instantes).
7. Envie `https://premium-invites.github.io/NOME-DO-REPOSITORIO/` pelo WhatsApp.
8. Se o WhatsApp mostrar a prévia anterior em cache, tente o mesmo link com `?v=2` ou `?v=3`.

## Como verificar se deu certo

Abra o convite publicado no computador, use `Ctrl+U` (Ver código-fonte) e procure `og:image`.
O **HTML publicado** deve ter:

```
<meta property="og:image" content="https://premium-invites.github.io/convite-interativo-maria-clara/assets/preview-whatsapp.jpg">
```

O valor deve ter um endereço **HTTPS real**. Se aparecer literalmente `{{ foto_social }}`, o Jekyll não processou o HTML: confirme a fonte de publicação e que `.nojekyll` não existe no repositório.

A arte deve abrir sozinha ao acessar `https://premium-invites.github.io/NOME-DO-REPOSITORIO/assets/preview-whatsapp.jpg`.

## O que não muda

- O motor `index.html` do convite, exceto pela introdução do cabeçalho de prévia.
- Editor `?editor=1`, botões invisíveis e Liquid Glass configuráveis no `config.js`.
- Pasta `album/`: V6 do Master v1.2.1 com correção de upload iPhone.
- Dados do convidado e links controlados pelo `config.js`.

## Observações importantes

- O título do card é derivado **do nome do repositório**, não do `config.js`. Mantenha o nome do repositório reconhecível. A arte 1200 × 630 já mostra todos os dados do evento.
- O `config.js` **não** pode gerar tags OG por conta própria: os leitores do WhatsApp não executam JS da página.
- As regras do Supabase continuam separadas por `eventoId` no SQL. As permissões de teste/anônimas não são adequadas para fotos privadas.
- Se você usa domínio próprio ou Actions, o processo precisa de adaptação; não suponha que o padrão funcione sem o Jekyll.
