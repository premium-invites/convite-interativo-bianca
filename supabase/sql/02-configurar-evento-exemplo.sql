-- COPIE ESTE ARQUIVO, SUBSTITUA AS INFORMAÇÕES E EXECUTE NO SQL EDITOR.
-- Não execute com os valores fictícios abaixo.
-- evento_id deve ser IGUAL a confirmacao.eventoId no config.js.

insert into public.rsvp_eventos
  (evento_id, ativo, permitir_alterar, permitir_acompanhantes, max_acompanhantes)
values
  ('evento-exemplo-2027', true, true, false, 0)
on conflict (evento_id) do update set
  ativo=excluded.ativo,
  permitir_alterar=excluded.permitir_alterar,
  permitir_acompanhantes=excluded.permitir_acompanhantes,
  max_acompanhantes=excluded.max_acompanhantes;

-- Este e-mail terá permissão para baixar a lista após autenticar via Supabase Auth.
insert into public.rsvp_admin_emails (evento_id, email)
values ('evento-exemplo-2027', 'cliente@exemplo.com')
on conflict do nothing;

-- Para retirar acesso de cliente antigo:
-- delete from public.rsvp_admin_emails
-- where evento_id = 'evento-exemplo-2027' and email = 'cliente@exemplo.com';

-- Para encerrar novas confirmações mantendo a consulta da cliente:
-- update public.rsvp_eventos set ativo=false where evento_id='evento-exemplo-2027';

-- IMPORTANTE: a tabela de eventos é a autoridade para as permissões.
-- Se alterar maxAcompanhantes ou permitirAlterarResposta no config.js,
-- atualize também os valores correspondentes em public.rsvp_eventos.
