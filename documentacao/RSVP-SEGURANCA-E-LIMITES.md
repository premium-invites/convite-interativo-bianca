# RSVP v1.4 — Segurança e limitações reais

## Um registro por navegador, não por pessoa

Um token aleatório de 256 bits é criado no navegador e armazenado em `localStorage` sob uma chave que inclui `eventoId`. A Edge Function guarda apenas `SHA-256(eventoId + ':' + token)`. A restrição `unique(evento_id,token_hash)` evita dois cadastros com o mesmo token.

Quem usa **outro navegador**, **outro dispositivo**, **modo privado** ou **limpa o armazenamento** pode registrar um novo token. Não é possível impedir de forma confiável uma duplicação por pessoa usando somente armazenamento do navegador. Da mesma forma, duas pessoas usando exatamente o mesmo navegador/perfil compartilham essa confirmação.

Se o evento exigir lista fechada de convidados, adote posteriormente links de convidado individuais ou códigos de convite e verificação adicional. Nome igual não serve como identificação segura.

## O que o visitante pode fazer

- **Registrar**: criar apenas o seu registro usando token aleatório.
- **Consultar**: recuperar apenas o registro correspondente ao mesmo token.
- **Alterar**: atualizar presença/quantidade no mesmo registro, se o evento autorizar no banco.
- **Não pode**: listar os demais nomes, alterar nome após a inscrição ou escolher outro registro a partir de ID público.

## O que a cliente pode fazer

- Entrar por Supabase Auth usando e-mail autorizado para o evento.
- Consultar somente a lista de seu evento, após a função validar o token de login e e-mail autorizado.
- Baixar planilha com dados da última consulta ao painel.

## Controles no banco

- RLS habilitado em todas as tabelas RSVP.
- Sem políticas públicas de `SELECT` ou `UPDATE`.
- A chave secreta fica na Edge Function, nunca no `config.js` ou HTML.
- Registro identificado pelo hash do token do navegador.
- Limite de solicitações por hash do IP, evento e ação em janelas de uma hora.
- `evento_id` separa os aniversários.
- O nome não é retornado em pesquisas por nome, apenas pelo token autorizado.

## Atenção

Os recursos reduzirem duplicidade acidental e acesso indevido, mas **não garantem identidade real do convidado**. Os limites de rede não substituem controle antifraude mais rigoroso; convidados em uma mesma rede podem compartilhar o limite. Planeje testes com tráfego real e proteção adicional se o link for amplamente distribuído.

## Consistência do config.js

`usarListaSupabase: true/false` realmente altera o destino do botão sem mudar o servidor.

As opções `permitirAlterarResposta`, `permitirAcompanhantes` e `maxAcompanhantes` controlam a interface. Para evitar que alguém altere o JavaScript e ignore essas regras, a Edge Function segue os valores registrados em `rsvp_eventos`; mantenha os dois sincronizados.

`bloquearNovoCadastro` e `reconhecerNavegador` são mantidos como opções descritivas do fluxo atual; o sistema **sempre reutiliza o token do navegador e impede o segundo cadastro com o mesmo token**, pois essa é a propriedade central solicitada. Não altere essas opções para `false` esperando liberar múltiplos cadastros: isso exigiria um fluxo de múltiplos convites por navegador, que não faz parte desta versão.

`permitirEditarNome: false` é obrigatório nesta versão. Mesmo se alguém modificar o frontend, a API não permite editar o nome depois da primeira confirmação.

**Não use o módulo em produção sem configurar e testar o Supabase.**
