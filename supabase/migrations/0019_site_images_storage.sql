-- CMS fase 2: imágenes del sitio en Supabase Storage.
--
-- Bucket público `site-images`. Cada archivo se guarda bajo
-- `{tenant_id}/...`, de modo que la escritura se restringe por tenant con
-- has_tenant_role (super_admin / tenant_admin / editor_contenido). La lectura
-- es pública (las imágenes se muestran en el sitio). La URL pública resultante
-- se guarda en site_content con la clave `photo.<slot>`.

insert into storage.buckets (id, name, public)
values ('site-images', 'site-images', true)
on conflict (id) do update set public = true;

-- Lectura pública de los objetos del bucket.
drop policy if exists site_images_read on storage.objects;
create policy site_images_read
  on storage.objects for select
  using (bucket_id = 'site-images');

-- Escritura (insert/update/delete) solo para roles con permiso de contenido del
-- tenant dueño de la carpeta (primer segmento de la ruta = tenant_id).
drop policy if exists site_images_insert on storage.objects;
create policy site_images_insert
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'site-images'
    and (storage.foldername(name))[1] ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
    and public.has_tenant_role(((storage.foldername(name))[1])::uuid, array['tenant_admin','editor_contenido']::public.app_role[])
  );

drop policy if exists site_images_update on storage.objects;
create policy site_images_update
  on storage.objects for update to authenticated
  using (
    bucket_id = 'site-images'
    and (storage.foldername(name))[1] ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
    and public.has_tenant_role(((storage.foldername(name))[1])::uuid, array['tenant_admin','editor_contenido']::public.app_role[])
  )
  with check (
    bucket_id = 'site-images'
    and (storage.foldername(name))[1] ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
    and public.has_tenant_role(((storage.foldername(name))[1])::uuid, array['tenant_admin','editor_contenido']::public.app_role[])
  );

drop policy if exists site_images_delete on storage.objects;
create policy site_images_delete
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'site-images'
    and (storage.foldername(name))[1] ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
    and public.has_tenant_role(((storage.foldername(name))[1])::uuid, array['tenant_admin','editor_contenido']::public.app_role[])
  );
