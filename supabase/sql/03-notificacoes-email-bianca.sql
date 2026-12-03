-- RSVP Bianca: e-mail automático opcional. Não executa sozinho pelo GitHub.
-- Antes de ativar true, configure RESEND_API_KEY e RSVP_EMAIL_FROM
-- nos Secrets da Edge Function (domínio verificado em Resend).
-- v_excel true anexa a planilha Excel (.xlsx) formatada a cada confirmação/alteração.
DO $mail$
DECLARE
  v_evento text := 'convite-bianca-05-03';
  v_nome text := 'Bianca';
  v_ativo boolean := false; -- MUDAR PARA true PARA ENVIAR
  v_destino text := NULL;   -- MUDAR PARA 'email-real-da-cliente@dominio.com'
  v_excel boolean := true;
BEGIN
  IF v_ativo AND (v_destino IS NULL OR v_destino !~ '^[^@[:space:]]+@[^@[:space:]]+[.][^@[:space:]]+$') THEN
    RAISE EXCEPTION 'Informe o e-mail da Bianca antes de ativar.';
  END IF;
  INSERT INTO public.rsvp_email_config (evento_id,ativo,destinatario,nome_evento,anexar_lista_excel,atualizado_em)
  VALUES (v_evento,v_ativo,lower(btrim(v_destino)),v_nome,v_excel,now())
  ON CONFLICT(evento_id) DO UPDATE SET
    ativo=excluded.ativo, destinatario=excluded.destinatario,
    nome_evento=excluded.nome_evento, anexar_lista_excel=excluded.anexar_lista_excel,
    atualizado_em=now();
END
$mail$;
