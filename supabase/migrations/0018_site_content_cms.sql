-- CMS fase 1: contenido editable del sitio (textos institucionales).
--
-- Modelo clave-valor por tenant: cada pieza editable es una fila
-- (tenant_id, key) con su valor en JSONB. El sitio público lee estos valores
-- y, si una clave no existe, usa el texto por defecto del código
-- (src/shared/constants/site.ts). Así el contenido se migra campo por campo
-- sin romper nada.
--
-- Permisos: lectura pública (el contenido es público de todos modos);
-- escritura solo para super_admin, tenant_admin y editor_contenido
-- (el "webmaster": perfil que solo administra contenido, sin cotizaciones).

create table if not exists public.site_content (
  id         uuid primary key default gen_random_uuid(),
  tenant_id  uuid not null references public.tenants(id) on delete cascade,
  key        text not null,
  value      jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null,
  unique (tenant_id, key)
);

create index if not exists site_content_tenant_idx on public.site_content(tenant_id);

alter table public.site_content enable row level security;

-- Lectura pública (anon + authenticated): el contenido se muestra en el sitio.
drop policy if exists site_content_public_read on public.site_content;
create policy site_content_public_read
  on public.site_content for select
  using (true);

-- Escritura: super_admin (vía has_tenant_role), tenant_admin o editor_contenido
-- del mismo tenant.
drop policy if exists site_content_write on public.site_content;
create policy site_content_write
  on public.site_content for all
  using (public.has_tenant_role(tenant_id, array['tenant_admin','editor_contenido']::public.app_role[]))
  with check (public.has_tenant_role(tenant_id, array['tenant_admin','editor_contenido']::public.app_role[]));
