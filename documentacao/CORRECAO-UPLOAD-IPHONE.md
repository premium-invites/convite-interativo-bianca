# Compatibilidade de upload com iPhone e Safari (v1.2.1)

## O que foi corrigido
No Safari, o canvas pode gerar imagem PNG quando solicitado WebP. O bucket `fotos-eventos` era exclusivamente `image/webp`, portanto o envio falhava com `mime type image/png is not supported`.

## Como funciona agora
- O álbum tenta WebP e verifica `Blob.type`.
- Se o navegador não gerar WebP, exporta JPEG (qualidade de foto) com extensão `.jpg` e o MIME correto.
- A miniatura utiliza o mesmo formato da imagem moldurada, permitindo ao álbum encontrar a miniatura pelo nome.
- O arquivo original continua sem alterações no bucket privado `originais-eventos`.
- O SQL por evento autoriza `webp` e `jpg` em `framed` e `thumbs`, atualiza a configuração de MIME do bucket público para suportar JPEG e mantém o acesso restrito ao identificador da festa.

## Aplicação em repositórios já publicados
Atualize `album/index.html` e execute o SQL atualizado para o mesmo identificador de evento no Supabase. As imagens e o `album/config.js` não mudam. No celular, feche a aba antiga e reabra o link com `?v=2` caso o navegador mantenha código antigo em cache.

## Arquivos órfãos de uploads interrompidos
Quando um erro acontece após enviar o original, pode ficar uma fotografia original privada sem linha na tabela `public.fotos`. Não exclua uma foto de cliente automaticamente; faça a limpeza administrativa com autorização, após confirmar que a fotografia foi reenviada com sucesso.

A aplicação usa uploads anônimos e o bucket de imagens decoradas é público, conforme arquitetura existente.
