'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { getPortalContext, canEditContent } from '@/features/auth/services/session'
import { CONTENT_KEYS } from '@/features/cms/services/content'
import { SEGMENTS, type SegmentSlug } from '@/shared/constants/site'
import type { Json } from '@/lib/supabase/database.types'

export type CmsState = { ok?: boolean; error?: string }

/** Rutas públicas que dependen del contenido editable (para refrescarlas). */
const PUBLIC_PATHS = [
  '/',
  '/nosotros',
  '/contacto',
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

  for (const p of PUBLIC_PATHS) revalidatePath(p)
  return { ok: true }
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
