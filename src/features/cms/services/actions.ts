'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { getPortalContext, canEditContent } from '@/features/auth/services/session'
import {
  CONTENT_KEYS,
  PHOTO_SLOTS,
  SECTION_HEADINGS,
  type PhotoSlot,
} from '@/features/cms/services/content'
import { SEGMENTS, type SegmentSlug } from '@/shared/constants/site'
import type { Json } from '@/lib/supabase/database.types'

export type CmsState = { ok?: boolean; error?: string }
export type UploadState = { ok?: boolean; error?: string; url?: string }

/** Rutas públicas que dependen del contenido editable (para refrescarlas). */
const PUBLIC_PATHS = [
  '/',
  '/nosotros',
  '/contacto',
  '/aliados',
  '/seguros/personas',
  '/seguros/empresas',
  '/seguros/colectivos',
]

/** Guarda un conjunto de claves para el tenant actual, si hay permiso. */
async function saveKeys(entries: { key: string; value: Json }[]): Promise<CmsState> {
  const ctx = await getPortalContext()
  if (!ctx) return { error: 'Tu sesión expiró. Vuelve a iniciar sesión.' }
  if (!canEditContent(ctx.role)) return { error: 'No tienes permiso para editar el contenido.' }

  const supabase = await createClient()
  const rows = entries.map((e) => ({
    tenant_id: ctx.tenant.id,
    key: e.key,
    value: e.value,
    updated_by: ctx.userId,
    updated_at: new Date().toISOString(),
  }))

  const { error } = await supabase
    .from('site_content')
    .upsert(rows as never, { onConflict: 'tenant_id,key' })
  if (error) return { error: 'No se pudo guardar. Inténtalo de nuevo.' }

  revalidatePublic()
  return { ok: true }
}

function revalidatePublic() {
  // El header y el pie viven en el layout de marketing: revalidar el layout
  // refresca ese "cromo" en todas las páginas, no solo en las listadas abajo.
  revalidatePath('/', 'layout')
  for (const p of PUBLIC_PATHS) revalidatePath(p)
}

// --- Institucional: tagline, misión, visión ------------------------------

const InstitutionalSchema = z.object({
  tagline: z.string().trim().min(1, 'El lema no puede estar vacío.').max(200),
  mision: z.string().trim().min(1, 'La misión no puede estar vacía.').max(1200),
  vision: z.string().trim().min(1, 'La visión no puede estar vacía.').max(1200),
})

export async function saveInstitutionalAction(_prev: CmsState, formData: FormData): Promise<CmsState> {
  const parsed = InstitutionalSchema.safeParse({
    tagline: formData.get('tagline'),
    mision: formData.get('mision'),
    vision: formData.get('vision'),
  })
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Datos inválidos.' }

  return saveKeys([
    { key: CONTENT_KEYS.tagline, value: parsed.data.tagline },
    { key: CONTENT_KEYS.mision, value: parsed.data.mision },
    { key: CONTENT_KEYS.vision, value: parsed.data.vision },
  ])
}

// --- Filosofía: lista de pilares (title + body) --------------------------

const PhilosophySchema = z.object({
  items: z
    .array(
      z.object({
        title: z.string().trim().min(1, 'Cada pilar necesita un título.').max(80),
        body: z.string().trim().min(1, 'Cada pilar necesita una descripción.').max(600),
      })
    )
    .min(1, 'Agrega al menos un pilar.')
    .max(8),
})

export async function savePhilosophyAction(_prev: CmsState, formData: FormData): Promise<CmsState> {
  const titles = formData.getAll('title').map(String)
  const bodies = formData.getAll('body').map(String)
  const items = titles.map((title, i) => ({ title, body: bodies[i] ?? '' }))

  const parsed = PhilosophySchema.safeParse({ items })
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Datos inválidos.' }

  return saveKeys([{ key: CONTENT_KEYS.filosofia, value: parsed.data.items as Json }])
}

// --- Segmentos: subtítulos -----------------------------------------------

const SegmentsSchema = z.object({
  personas: z.string().trim().min(1).max(300),
  empresas: z.string().trim().min(1).max(300),
  colectivos: z.string().trim().min(1).max(300),
})

export async function saveSegmentsAction(_prev: CmsState, formData: FormData): Promise<CmsState> {
  const parsed = SegmentsSchema.safeParse({
    personas: formData.get('personas'),
    empresas: formData.get('empresas'),
    colectivos: formData.get('colectivos'),
  })
  if (!parsed.success) return { error: 'Los subtítulos no pueden estar vacíos.' }

  return saveKeys(
    (Object.keys(SEGMENTS) as SegmentSlug[]).map((slug) => ({
      key: CONTENT_KEYS.segmentSubtitle(slug),
      value: parsed.data[slug],
    }))
  )
}

// --- Contacto: buzones por área ------------------------------------------

const ContactSchema = z.object({
  areas: z
    .array(
      z.object({
        area: z.string().trim().min(1, 'Cada buzón necesita un nombre de área.').max(80),
        email: z.string().trim().email('Correo inválido en uno de los buzones.'),
      })
    )
    .min(1, 'Agrega al menos un buzón.')
    .max(12),
})

export async function saveContactAction(_prev: CmsState, formData: FormData): Promise<CmsState> {
  const areas = formData.getAll('area').map(String)
  const emails = formData.getAll('email').map(String)
  const items = areas.map((area, i) => ({ area, email: emails[i] ?? '' }))

  const parsed = ContactSchema.safeParse({ areas: items })
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Datos inválidos.' }

  return saveKeys([{ key: CONTENT_KEYS.contactAreas, value: parsed.data.areas as Json }])
}

// --- Imágenes: subir / restablecer ---------------------------------------

const BUCKET = 'site-images'
const MAX_BYTES = 5 * 1024 * 1024 // 5 MB
const EXT_BY_TYPE: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/avif': 'avif',
}

export async function uploadImageAction(_prev: CmsState, formData: FormData): Promise<CmsState> {
  const ctx = await getPortalContext()
  if (!ctx) return { error: 'Tu sesión expiró. Vuelve a iniciar sesión.' }
  if (!canEditContent(ctx.role)) return { error: 'No tienes permiso para editar el contenido.' }

  const slot = String(formData.get('slot') ?? '') as PhotoSlot
  if (!PHOTO_SLOTS.includes(slot)) return { error: 'Imagen desconocida.' }

  const file = formData.get('file')
  if (!(file instanceof File) || file.size === 0) return { error: 'Selecciona un archivo.' }
  if (file.size > MAX_BYTES) return { error: 'La imagen supera el máximo de 5 MB.' }

  const ext = EXT_BY_TYPE[file.type]
  if (!ext) return { error: 'Formato no permitido. Usa PNG, JPG, WEBP, GIF o AVIF.' }

  const supabase = await createClient()
  const path = `${ctx.tenant.id}/${slot}-${Date.now()}.${ext}`

  const { error: upErr } = await supabase.storage
    .from(BUCKET)
    .upload(path, file, { contentType: file.type, upsert: false })
  if (upErr) return { error: 'No se pudo subir la imagen. Inténtalo de nuevo.' }

  const { data: pub } = supabase.storage.from(BUCKET).getPublicUrl(path)
  return saveKeys([{ key: CONTENT_KEYS.image(slot), value: pub.publicUrl }])
}

export async function resetImageAction(_prev: CmsState, formData: FormData): Promise<CmsState> {
  const ctx = await getPortalContext()
  if (!ctx) return { error: 'Tu sesión expiró. Vuelve a iniciar sesión.' }
  if (!canEditContent(ctx.role)) return { error: 'No tienes permiso para editar el contenido.' }

  const slot = String(formData.get('slot') ?? '') as PhotoSlot
  if (!PHOTO_SLOTS.includes(slot)) return { error: 'Imagen desconocida.' }

  const supabase = await createClient()

  // Quita el override (el sitio vuelve a la imagen por defecto).
  const { error } = await supabase
    .from('site_content')
    .delete()
    .eq('tenant_id', ctx.tenant.id)
    .eq('key', CONTENT_KEYS.image(slot))
  if (error) return { error: 'No se pudo restablecer. Inténtalo de nuevo.' }

  // Limpieza best-effort de los archivos subidos para ese slot.
  const { data: files } = await supabase.storage.from(BUCKET).list(ctx.tenant.id)
  const toRemove = (files ?? [])
    .filter((f) => f.name.startsWith(`${slot}-`))
    .map((f) => `${ctx.tenant.id}/${f.name}`)
  if (toRemove.length) await supabase.storage.from(BUCKET).remove(toRemove)

  revalidatePublic()
  return { ok: true }
}

// --- Aliados: lista de aseguradoras + subida de logos --------------------

const PartnersSchema = z.object({
  count: z.string().trim().min(1, 'Indica el número que se muestra en los textos.').max(10),
  items: z
    .array(
      z.object({
        name: z.string().trim().min(1, 'Cada aliado necesita un nombre.').max(80),
        logo: z.string().trim().max(400).optional(),
        ratio: z.number().positive().max(20).optional(),
        dark: z.boolean(),
      })
    )
    .max(60),
})

export async function savePartnersAction(_prev: CmsState, formData: FormData): Promise<CmsState> {
  const names = formData.getAll('name').map(String)
  const logos = formData.getAll('logo').map(String)
  const ratios = formData.getAll('ratio').map(String)
  const darks = formData.getAll('dark').map(String)
  const count = String(formData.get('count') ?? '')

  const items = names.map((name, i) => {
    const ratioNum = Number(ratios[i])
    return {
      name,
      logo: logos[i]?.trim() || undefined,
      ratio: Number.isFinite(ratioNum) && ratioNum > 0 ? ratioNum : undefined,
      dark: darks[i] === '1',
    }
  })

  const parsed = PartnersSchema.safeParse({ count, items })
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Datos inválidos.' }

  // Normaliza para el JSON: sin claves undefined.
  const clean = parsed.data.items.map((p) => ({
    name: p.name,
    ...(p.logo ? { logo: p.logo } : {}),
    ...(p.ratio ? { ratio: p.ratio } : {}),
    ...(p.dark ? { dark: true } : {}),
  }))

  return saveKeys([
    { key: CONTENT_KEYS.partners, value: clean as Json },
    { key: CONTENT_KEYS.partnersCount, value: parsed.data.count },
  ])
}

/** Sube el logo de un aliado y devuelve su URL pública (llamada imperativa). */
export async function uploadPartnerLogoAction(formData: FormData): Promise<UploadState> {
  const ctx = await getPortalContext()
  if (!ctx) return { error: 'Tu sesión expiró. Vuelve a iniciar sesión.' }
  if (!canEditContent(ctx.role)) return { error: 'No tienes permiso para editar el contenido.' }

  const file = formData.get('file')
  if (!(file instanceof File) || file.size === 0) return { error: 'Selecciona un archivo.' }
  if (file.size > MAX_BYTES) return { error: 'El logo supera el máximo de 5 MB.' }

  const ext = EXT_BY_TYPE[file.type]
  if (!ext) return { error: 'Formato no permitido. Usa PNG, JPG, WEBP, GIF o AVIF.' }

  const supabase = await createClient()
  const path = `${ctx.tenant.id}/partners/logo-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`

  const { error: upErr } = await supabase.storage
    .from(BUCKET)
    .upload(path, file, { contentType: file.type, upsert: false })
  if (upErr) return { error: 'No se pudo subir el logo. Inténtalo de nuevo.' }

  const { data: pub } = supabase.storage.from(BUCKET).getPublicUrl(path)
  return { ok: true, url: pub.publicUrl }
}

// --- Menús: navegación superior + enlaces del pie ------------------------

const LinkSchema = z.object({
  label: z.string().trim().min(1, 'Cada enlace necesita un texto.').max(40),
  href: z
    .string()
    .trim()
    .min(1, 'Cada enlace necesita una ruta.')
    .max(200)
    .refine((h) => h.startsWith('/'), 'Las rutas deben empezar por "/" (enlaces internos del sitio).'),
})

const MenusSchema = z.object({
  nav: z.array(LinkSchema).min(1, 'Deja al menos un enlace en el menú.').max(12),
  services: z.array(LinkSchema).min(1, 'Deja al menos un enlace de seguros.').max(12),
})

export async function saveMenusAction(_prev: CmsState, formData: FormData): Promise<CmsState> {
  const navLabels = formData.getAll('navLabel').map(String)
  const navHrefs = formData.getAll('navHref').map(String)
  const svcLabels = formData.getAll('svcLabel').map(String)
  const svcHrefs = formData.getAll('svcHref').map(String)

  const nav = navLabels.map((label, i) => ({ label, href: navHrefs[i] ?? '' }))
  const services = svcLabels.map((label, i) => ({ label, href: svcHrefs[i] ?? '' }))

  const parsed = MenusSchema.safeParse({ nav, services })
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Datos inválidos.' }

  return saveKeys([
    { key: CONTENT_KEYS.navLinks, value: parsed.data.nav as Json },
    { key: CONTENT_KEYS.footerServices, value: parsed.data.services as Json },
  ])
}

// --- Pie: redes sociales + lema + línea legal ----------------------------

const httpsOrEmpty = z
  .string()
  .trim()
  .max(300)
  .refine((v) => v === '' || v.startsWith('https://'), 'Las URLs de redes deben empezar por https://')

const FooterSchema = z.object({
  facebook: httpsOrEmpty,
  instagram: httpsOrEmpty,
  linkedin: httpsOrEmpty,
  footerTagline: z.string().trim().min(1, 'El lema del pie no puede estar vacío.').max(300),
  legal: z.string().trim().min(1, 'La línea legal no puede estar vacía.').max(200),
})

export async function saveFooterAction(_prev: CmsState, formData: FormData): Promise<CmsState> {
  const parsed = FooterSchema.safeParse({
    facebook: formData.get('facebook') ?? '',
    instagram: formData.get('instagram') ?? '',
    linkedin: formData.get('linkedin') ?? '',
    footerTagline: formData.get('footerTagline') ?? '',
    legal: formData.get('legal') ?? '',
  })
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Datos inválidos.' }

  return saveKeys([
    {
      key: CONTENT_KEYS.social,
      value: {
        facebook: parsed.data.facebook,
        instagram: parsed.data.instagram,
        linkedin: parsed.data.linkedin,
      } as Json,
    },
    { key: CONTENT_KEYS.footerTagline, value: parsed.data.footerTagline },
    { key: CONTENT_KEYS.legalLine, value: parsed.data.legal },
  ])
}

// --- Home: listas (bullets, estadísticas, proceso, equipo) ---------------

const HomeTextsSchema = z.object({
  bullets: z.array(z.string().trim().min(1).max(120)).min(1, 'Agrega al menos un punto.').max(8),
  stats: z
    .array(
      z.object({
        value: z.string().trim().min(1, 'Cada estadística necesita un valor.').max(20),
        label: z.string().trim().min(1, 'Cada estadística necesita una etiqueta.').max(60),
      })
    )
    .min(1)
    .max(6),
  steps: z
    .array(
      z.object({
        title: z.string().trim().min(1, 'Cada paso necesita un título.').max(60),
        body: z.string().trim().min(1, 'Cada paso necesita una descripción.').max(300),
      })
    )
    .min(1)
    .max(6),
  team: z
    .array(
      z.object({
        name: z.string().trim().min(1, 'Cada integrante necesita un nombre.').max(80),
        role: z.string().trim().min(1, 'Cada integrante necesita un cargo.').max(80),
      })
    )
    .min(1)
    .max(12),
})

// --- Encabezados de secciones -------------------------------------------

export async function saveHeadingsAction(_prev: CmsState, formData: FormData): Promise<CmsState> {
  const out: Record<string, Record<string, string>> = {}

  for (const s of SECTION_HEADINGS) {
    const entry: Record<string, string> = {}
    for (const field of s.fields) {
      const raw = String(formData.get(`${s.id}__${field}`) ?? '').trim()
      if (field === 'title' && !raw) {
        return { error: `El título de «${s.label}» no puede estar vacío.` }
      }
      if (raw.length > 300) {
        return { error: `Un texto de «${s.label}» es demasiado largo.` }
      }
      if (raw) entry[field] = raw
    }
    if (Object.keys(entry).length) out[s.id] = entry
  }

  return saveKeys([{ key: CONTENT_KEYS.sections, value: out as Json }])
}

export async function saveHomeTextsAction(_prev: CmsState, formData: FormData): Promise<CmsState> {
  const bullets = formData.getAll('bullet').map(String)
  const statValues = formData.getAll('statValue').map(String)
  const statLabels = formData.getAll('statLabel').map(String)
  const stepTitles = formData.getAll('stepTitle').map(String)
  const stepBodies = formData.getAll('stepBody').map(String)
  const memberNames = formData.getAll('memberName').map(String)
  const memberRoles = formData.getAll('memberRole').map(String)

  const payload = {
    bullets,
    stats: statValues.map((value, i) => ({ value, label: statLabels[i] ?? '' })),
    steps: stepTitles.map((title, i) => ({ title, body: stepBodies[i] ?? '' })),
    team: memberNames.map((name, i) => ({ name, role: memberRoles[i] ?? '' })),
  }

  const parsed = HomeTextsSchema.safeParse(payload)
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Datos inválidos.' }

  return saveKeys([
    { key: CONTENT_KEYS.aboutBullets, value: parsed.data.bullets as Json },
    { key: CONTENT_KEYS.stats, value: parsed.data.stats as Json },
    { key: CONTENT_KEYS.processSteps, value: parsed.data.steps as Json },
    { key: CONTENT_KEYS.team, value: parsed.data.team as Json },
  ])
}
