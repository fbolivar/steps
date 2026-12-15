# PRP-002: CMS Fase 2 — Borrador, Historial y Auditoría

> **Estado**: PENDIENTE
> **Fecha**: 2026-12-15
> **Proyecto**: STEPS SEGUROS

---

## Objetivo

Elevar el CMS del webmaster (hoy publica en vivo al guardar) a un flujo con **borrador → vista previa → publicar**, **historial de versiones con reversión** y **auditoría de cambios**. El contenido del sitio deja de editarse "a ciegas sobre producción" y pasa a tener control editorial.

## Por Qué

| Problema (hoy) | Solución (fase 2) |
|----------------|-------------------|
| Guardar = publicar al instante; un error sale en vivo de inmediato | Borrador: se edita y se previsualiza antes de publicar |
| No hay forma de ver cómo quedará antes de que lo vea el público | Vista previa privada del sitio con los cambios sin publicar |
| Si un cambio quedó mal, no hay "deshacer"; toca reescribir a mano | Historial por publicación + **revertir** a una versión anterior |
| No se sabe quién cambió qué ni cuándo | Auditoría: actor, fecha y qué claves cambiaron en cada publicación |

**Valor de negocio**: reduce el riesgo de publicar errores en un sitio comercial en vivo, da autonomía real al cliente (edita con red de seguridad) y es una **fase facturable** con entregables claros. Diferencia el producto de "un formulario que escribe en la BD".

## Qué

### Criterios de Éxito
- [ ] El webmaster edita en **borrador**; el público sigue viendo lo **publicado** hasta que se pulse "Publicar".
- [ ] Botón **Vista previa**: abre el sitio real con los cambios del borrador, solo para usuarios autenticados (no indexable, no público).
- [ ] Botones **Publicar** (borrador→vivo + revalidación) y **Descartar borrador**.
- [ ] **Historial**: cada publicación queda registrada; se puede **revertir** (carga esa versión como borrador para revisar y publicar).
- [ ] **Auditoría**: por cada publicación se ve quién, cuándo y qué secciones/claves cambiaron.
- [ ] No se rompe nada existente: si una clave no tiene override, sigue usándose el texto por defecto del código (patrón actual).

### Comportamiento Esperado (Happy Path)
1. Webmaster entra a `/portal/contenido`, edita textos/imágenes → **Guardar** escribe al **borrador** (no al público).
2. Un aviso indica "Tienes cambios sin publicar"; pulsa **Vista previa** y ve el sitio con sus cambios.
3. Pulsa **Publicar** → el borrador pasa a vivo, se revalidan las páginas y se guarda una versión en el historial con su nombre y fecha.
4. Si algo quedó mal, entra a **Historial**, elige una versión previa y pulsa **Revertir** → vuelve como borrador para confirmar y publicar.

---

## Contexto

### Referencias (código existente a seguir)
- `src/features/cms/services/content.ts` — resolver override-sobre-default (hoy lee `value`).
- `src/features/cms/services/actions.ts` — `saveKeys` + `revalidatePublic()` (patrón de guardado y revalidación).
- `src/features/cms/components/*` — formularios del editor.
- `src/app/(portal)/portal/contenido/page.tsx` — página del editor (RLS: `tenant_admin`/`editor_contenido`).
- Tabla actual `site_content (tenant_id, key, value jsonb, updated_at, updated_by)` + bucket `site-images`.
- Next.js Draft Mode para la vista previa: https://nextjs.org/docs/app/building-your-application/configuring/draft-mode

### Modelo de Datos (cambios mínimos)
```sql
-- 1. Borrador: una columna nueva, sin tocar lecturas públicas (siguen leyendo value)
ALTER TABLE public.site_content
  ADD COLUMN draft_value jsonb;        -- NULL = sin cambios sin publicar

-- 2. Historial/auditoría: snapshot completo por publicación (simple de revertir)
CREATE TABLE public.site_content_snapshots (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id   uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  snapshot    jsonb NOT NULL,          -- { key: value, ... } de todas las claves al publicar
  changed_keys text[] NOT NULL DEFAULT '{}',
  note        text,                    -- nombre opcional de la versión
  created_by  uuid REFERENCES auth.users(id),
  created_at  timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.site_content_snapshots ENABLE ROW LEVEL SECURITY;
-- Lectura/escritura solo roles de edición del tenant (mismo patrón que site_content):
--   has_tenant_role(tenant_id, array['super_admin','tenant_admin','editor_contenido'])
```
> Nota: el resolver público sigue leyendo `value`. El borrador (`draft_value`) solo lo lee la **vista previa** (Draft Mode), nunca el público.

---

## Blueprint (Assembly Line)

> Solo FASES. Las subtareas se generan al entrar a cada fase (bucle agéntico).

### Fase 1: Borrador + Vista previa + Publicar
**Objetivo**: separar edición (borrador) de publicación. El editor guarda en `draft_value`; el público ve `value`; "Publicar" copia borrador→`value` y revalida; "Vista previa" (Draft Mode) renderiza el sitio leyendo `draft_value`; "Descartar" limpia el borrador.
**Validación**: editar no cambia el sitio público; la vista previa (solo autenticado) sí muestra el cambio; publicar lo hace visible; descartar lo revierte.

### Fase 2: Historial + Revertir
**Objetivo**: en cada publicación, snapshot en `site_content_snapshots`. Nueva vista "Historial" lista versiones (fecha, autor, nota, claves cambiadas); "Revertir" carga una versión como borrador.
**Validación**: tras varias publicaciones hay N versiones; revertir una vieja la trae a borrador y, al publicar, el sitio vuelve a ese estado.

### Fase 3: Auditoría + Validación final
**Objetivo**: mostrar en el historial quién/cuándo/qué cambió (diff de `changed_keys`); indicador "cambios sin publicar" en el editor; etiqueta/nota opcional por publicación.
**Validación**:
- [ ] `npm run typecheck` pasa
- [ ] `npm run build` exitoso
- [ ] Playwright: editar→preview→publicar→revertir end-to-end (con usuario de prueba desechable, luego eliminado)
- [ ] Criterios de éxito cumplidos; producción sin overrides de prueba

---

## Gotchas

- [ ] **No romper lecturas públicas**: el resolver público debe seguir leyendo `value`. Solo la vista previa lee `draft_value`.
- [ ] **Revalidar solo al publicar**, nunca al guardar borrador (si no, el público vería borradores).
- [ ] **Vista previa segura**: activar Draft Mode solo tras verificar sesión con rol de edición; `noindex`; la cookie de Draft Mode no debe quedar activa para anónimos.
- [ ] **RLS** en `site_content_snapshots` con el mismo patrón `has_tenant_role` (por tenant); el `snapshot` puede incluir rutas de imágenes, no archivos.
- [ ] **Migración de datos**: al desplegar, inicializar `draft_value = NULL` (sin cambios pendientes) y, opcionalmente, crear un snapshot inicial "estado actual".
- [ ] **Usuarios de prueba por SQL**: columnas de token GoTrue deben ir `''` y no NULL (ver memoria `test-users-gotrue`); limpiar siempre tras probar (BD conecta a producción).
- [ ] **Imágenes**: el flujo de Storage ya es inmediato; en fase 2 el "borrador" aplica a la referencia en `site_content`, no al archivo subido (el archivo puede subirse ya y solo publicarse la referencia).

## Anti-Patrones
- ❌ Guardar borradores en `localStorage` del navegador (se pierden, no sirven multiusuario).
- ❌ Versionar por-clave con decenas de filas por edición (ruido); preferir snapshot por publicación.
- ❌ Exponer la vista previa con un token adivinable o sin `noindex`.
- ❌ Programación de publicaciones (scheduled) en esta fase: es fase 3+, no meter aquí.

---

## 🧠 Aprendizajes (Self-Annealing)

> Crece durante la implementación.
