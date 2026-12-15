import 'server-only'
import { cache } from 'react'
import { createClient } from '@/lib/supabase/server'
import { COMPANY, SEGMENTS, CONTACT_AREAS, type SegmentSlug } from '@/shared/constants/site'

/**
 * CMS fase 1 — textos institucionales.
 *
 * El contenido editable vive en la tabla `site_content` como pares (key, value)
 * JSONB por tenant. Este módulo resuelve el "copy" del sitio combinando esos
 * overrides sobre los valores por defecto del código (constants/site.ts): si una
 * clave no existe en la BD, se usa el texto por defecto. Así el webmaster edita
 * sin que nada se rompa, y el sitio nunca queda vacío.
 */

export type PhilosophyItem = { title: string; body: string }
export type ContactArea = { area: string; email: string }

export type SiteCopy = {
  company: {
    tagline: string
    mision: string
    vision: string
    filosofia: PhilosophyItem[]
  }
  segments: Record<SegmentSlug, { slug: SegmentSlug; title: string; subtitle: string }>
  contactAreas: ContactArea[]
}

/** Claves canónicas de `site_content` para la fase 1. */
export const CONTENT_KEYS = {
  tagline: 'company.tagline',
  mision: 'company.mision',
  vision: 'company.vision',
  filosofia: 'company.filosofia',
  contactAreas: 'contact.areas',
  segmentSubtitle: (slug: SegmentSlug) => `segment.${slug}.subtitle`,
} as const

function asString(value: unknown, fallback: string): string {
  return typeof value === 'string' && value.trim() ? value : fallback
}

function asPhilosophy(value: unknown, fallback: PhilosophyItem[]): PhilosophyItem[] {
  if (!Array.isArray(value)) return fallback
  const items = value
    .filter((i): i is PhilosophyItem => !!i && typeof i === 'object')
    .map((i) => ({
      title: asString((i as PhilosophyItem).title, ''),
      body: asString((i as PhilosophyItem).body, ''),
    }))
    .filter((i) => i.title || i.body)
  return items.length ? items : fallback
}

function asContactAreas(value: unknown, fallback: ContactArea[]): ContactArea[] {
  if (!Array.isArray(value)) return fallback
  const items = value
    .filter((i): i is ContactArea => !!i && typeof i === 'object')
    .map((i) => ({
      area: asString((i as ContactArea).area, ''),
      email: asString((i as ContactArea).email, ''),
    }))
    .filter((i) => i.area && i.email)
  return items.length ? items : fallback
}

/** Mapa bruto key→value de un tenant (para la UI del CMS). */
export const getContentMap = cache(async (tenantId: string): Promise<Record<string, unknown>> => {
  const supabase = await createClient()
  const { data } = await supabase
    .from('site_content')
    .select('key, value')
    .eq('tenant_id', tenantId)

  const rows = (data ?? []) as Array<{ key: string; value: unknown }>
  const map: Record<string, unknown> = {}
  for (const row of rows) map[row.key] = row.value
  return map
})

/** Copy resuelto (overrides sobre defaults) para el sitio público. */
export const getSiteCopy = cache(async (tenantId: string): Promise<SiteCopy> => {
  const map = await getContentMap(tenantId)

  const segments = Object.fromEntries(
    (Object.keys(SEGMENTS) as SegmentSlug[]).map((slug) => [
      slug,
      {
        slug,
        title: SEGMENTS[slug].title,
        subtitle: asString(map[CONTENT_KEYS.segmentSubtitle(slug)], SEGMENTS[slug].subtitle),
      },
    ])
  ) as SiteCopy['segments']

  return {
    company: {
      tagline: asString(map[CONTENT_KEYS.tagline], COMPANY.tagline),
      mision: asString(map[CONTENT_KEYS.mision], COMPANY.mision),
      vision: asString(map[CONTENT_KEYS.vision], COMPANY.vision),
      filosofia: asPhilosophy(map[CONTENT_KEYS.filosofia], [...COMPANY.filosofia]),
    },
    segments,
    contactAreas: asContactAreas(map[CONTENT_KEYS.contactAreas], [...CONTACT_AREAS]),
  }
})
