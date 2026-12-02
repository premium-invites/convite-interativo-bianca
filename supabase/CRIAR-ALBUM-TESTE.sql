-- PREMIUM INVITES STUDIO — CRIAR UM ÁLBUM V6 PARA TESTES (SQL REUTILIZÁVEL)
-- Banco: projeto EXISTENTE da Premium Invites. Não cria projeto, tabela nem bucket.
-- ATENÇÃO: essas permissões usam a função pública (anon) e são EXCLUSIVAS DE TESTE.
-- Não disponibilize para os convidados reais sem substituir por uma arquitetura segura.
--
-- COMO USAR:
-- 1. Preencha somente v_evento abaixo com o mesmo eventoId de album/config.js.
-- 2. Supabase > SQL Editor > New query > cole tudo > Run.
-- 3. Pode rodar novamente para o mesmo evento; o script é idempotente e atualiza as políticas.
-- 4. As pastas serão criadas automaticamente no primeiro upload.
--
DO $album_premium$
DECLARE
  v_evento text := 'cliente-exemplo-2027'; -- <<<<<<<<<<<<<<<< EDITE SÓ AQUI
  v_nome text;
BEGIN
  IF v_evento !~ '^[a-z0-9]+(-[a-z0-9]+)*$' OR length(v_evento) > 35 THEN
    RAISE EXCEPTION 'eventoId invalido. Use letras minusculas, numeros e hifens; sem espacos nem acentos.';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM storage.buckets WHERE id = 'fotos-eventos' AND public) THEN
    RAISE EXCEPTION 'Bucket publico fotos-eventos nao encontrado; nao use este script noutro projeto.';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM storage.buckets WHERE id = 'originais-eventos' AND NOT public) THEN
    RAISE EXCEPTION 'Bucket privado originais-eventos nao encontrado.';
  END IF;
  IF to_regclass('public.fotos') IS NULL THEN
    RAISE EXCEPTION 'Tabela public.fotos nao encontrada.';
  END IF;
  -- JPEG é a alternativa para navegadores que não exportam Canvas em WebP.
  -- Restrição global do bucket; pastas/políticas continuam separadas por evento.
  UPDATE storage.buckets
     SET allowed_mime_types = array_append(allowed_mime_types, 'image/jpeg')
   WHERE id = 'fotos-eventos'
     AND allowed_mime_types IS NOT NULL
     AND NOT ('image/jpeg' = ANY(allowed_mime_types));
  v_nome := replace(v_evento, '-', '_');

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='fotos' AND policyname='ler_fotos_'||v_nome||'_teste') THEN
    EXECUTE format('CREATE POLICY %I ON public.fotos FOR SELECT TO anon USING (evento_id = %L)',
      'ler_fotos_'||v_nome||'_teste', v_evento);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='fotos' AND policyname='enviar_fotos_'||v_nome||'_teste') THEN
    EXECUTE format('CREATE POLICY %I ON public.fotos FOR INSERT TO anon WITH CHECK (
       evento_id = %L
       AND arquivo ~ %L
       AND arquivo_original ~ %L
       AND length(trim(nome_convidado)) BETWEEN 1 AND 50
    )',
      'enviar_fotos_'||v_nome||'_teste', v_evento,
      '^'||v_evento||'/framed/[^/]+[.](webp|jpg)$',
      '^'||v_evento||'/original/[^/]+[.](jpg|jpeg|png|webp|heic|heif)$');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='storage' AND tablename='objects' AND policyname='upload_molduradas_'||v_nome||'_teste') THEN
    EXECUTE format('CREATE POLICY %I ON storage.objects FOR INSERT TO anon WITH CHECK (
       bucket_id = ''fotos-eventos''
       AND (storage.foldername(name))[1] = %L
       AND (storage.foldername(name))[2] IN (''framed'',''thumbs'')
       AND array_length(storage.foldername(name),1)=2
       AND lower(storage.extension(name)) IN (''webp'',''jpg'')
    )', 'upload_molduradas_'||v_nome||'_teste', v_evento);
  END IF;

  -- Atualiza políticas de um evento já criado com uma versão anterior do SQL.
  EXECUTE format('ALTER POLICY %I ON public.fotos WITH CHECK (
       evento_id = %L
       AND arquivo ~ %L
       AND arquivo_original ~ %L
       AND length(trim(nome_convidado)) BETWEEN 1 AND 50
    )',
      'enviar_fotos_'||v_nome||'_teste', v_evento,
      '^'||v_evento||'/framed/[^/]+[.](webp|jpg)$',
      '^'||v_evento||'/original/[^/]+[.](jpg|jpeg|png|webp|heic|heif)$');
  EXECUTE format('ALTER POLICY %I ON storage.objects WITH CHECK (
       bucket_id = ''fotos-eventos''
       AND (storage.foldername(name))[1] = %L
       AND (storage.foldername(name))[2] IN (''framed'',''thumbs'')
       AND array_length(storage.foldername(name),1)=2
       AND lower(storage.extension(name)) IN (''webp'',''jpg'')
    )', 'upload_molduradas_'||v_nome||'_teste', v_evento);

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='storage' AND tablename='objects' AND policyname='upload_originais_'||v_nome||'_teste') THEN
    EXECUTE format('CREATE POLICY %I ON storage.objects FOR INSERT TO anon WITH CHECK (
       bucket_id = ''originais-eventos''
       AND (storage.foldername(name))[1] = %L
       AND (storage.foldername(name))[2] = ''original''
       AND array_length(storage.foldername(name),1)=2
       AND lower(storage.extension(name)) IN (''jpg'',''jpeg'',''png'',''webp'',''heic'',''heif'')
    )', 'upload_originais_'||v_nome||'_teste', v_evento);
  END IF;

  RAISE NOTICE '4 politicas de teste verificadas/criadas para %', v_evento;
END
$album_premium$;

-- Verifique em Database > Policies e Storage > Policies após executar.
-- Para entregar a clientes reais: consulte documentacao/SEGURANCA.md.
