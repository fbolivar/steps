import 'server-only'
import { cache } from 'react'
import { createClient } from '@/lib/supabase/server'
import {
  COMPANY,
  SEGMENTS,
  CONTACT_AREAS,
  NAV_LINKS,
  PARTNERS,
  ABOUT_BULLETS,
  TRUST_STATS,
  PROCESS_STEPS,
  TEAM,
  type SegmentSlug,
  type Partner,
  type TeamMember,
} from '@/shared/constants/site'
import { PHOTO } from '@/shared/lib/photos'

/** Slots de imagen con nombre (héroes y bandas) editables desde el CMS. */
export type PhotoSlot = keyof typeof PHOTO
export const PHOTO_SLOTS = Object.keys(PHOTO) as PhotoSlot[]

/** Etiquetas legibles de cada slot para la UI del CMS. */
export const PHOTO_SLOT_LABELS: Record<PhotoSlot, string> = {
  hero: 'Portada (home)',
  about: 'Nosotros / sección "esencia"',
  advisory: 'Asesoría',
  ctaBand: 'Banda CTA',
  finalCta: 'CTA final',
  contact: 'Contacto',
  personas: 'Segmento Personas',
  empresas: 'Segmento Empresas',
  colectivos: 'Segmento Colectivos',
  nosotros: 'Nosotros (portada)',
  aliados: 'Aliados (portada)',
}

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
export type Stat = { value: string; label: string }
export type ProcessStep = { title: string; body: string }
export type NavLink = { href: string; label: string }
export type SocialLinks = { facebook: string; instagram: string; linkedin: string }

export type SiteCopy = {
  company: {
    tagline: string
    mision: string
    vision: string
    filosofia: PhilosophyItem[]
  }
  segments: Record<SegmentSlug, { slug: SegmentSlug; title: string; subtitle: string }>
  contactAreas: ContactArea[]
  partnersCount: string
  aboutBullets: string[]
  stats: Stat[]
  processSteps: ProcessStep[]
  team: TeamMember[]
}

/** Enlaces del pie por defecto (sección "Seguros"). */
export const DEFAULT_FOOTER_SERVICES: NavLink[] = [
  { label: 'Vida', href: '/seguros/personas/vida' },
  { label: 'Salud', href: '/seguros/personas/salud' },
  { label: 'Autos', href: '/seguros/personas/auto' },
  { label: 'Hogar', href: '/seguros/personas/hogar' },
  { label: 'Empresas', href: '/seguros/empresas' },
  { label: 'Colectivos', href: '/seguros/colectivos' },
]

/** Lema y línea legal por defecto del pie. */
export const DEFAULT_FOOTER_TAGLINE =
  'Tranquilidad y protección con soluciones de seguros a la medida de personas, familias y empresas.'
export const DEFAULT_FOOTER_LEGAL = 'Vigilada Superintendencia Financiera de Colombia'

/** "Cromo" del sitio: menús, pie y redes — resuelto para header y footer. */
export type SiteChrome = {
  navLinks: NavLink[]
  footerServices: NavLink[]
  footerTagline: string
  legalLine: string
  social: SocialLinks
}

/** Claves canónicas de `site_content` para la fase 1. */
export const CONTENT_KEYS = {
  tagline: 'company.tagline',
  mision: 'company.mision',
  vision: 'company.vision',
  filosofia: 'company.filosofia',
  contactAreas: 'contact.areas',
  partnersCount: 'partners.count',
  segmentSubtitle: (slug: SegmentSlug) => `segment.${slug}.subtitle`,
  image: (slot: PhotoSlot) => `image.${slot}`,
  aboutBullets: 'home.aboutBullets',
  stats: 'home.stats',
  processSteps: 'home.processSteps',
  team: 'home.team',
  partners: 'partners.list',
  navLinks: 'nav.links',
  footerServices: 'footer.services',
  footerTagline: 'footer.tagline',
  legalLine: 'footer.legal',
  social: 'footer.social',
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

/** Lista de strings no vacíos; si no hay ninguno, usa el fallback. */
function asStringList(value: unknown, fallback: string[]): string[] {
  if (!Array.isArray(value)) return fallback
  const items = value.map((i) => (typeof i === 'string' ? i.trim() : '')).filter(Boolean)
  return items.length ? items : fallback
}

/** Lista de objetos con dos campos string; filtra los vacíos. */
function asPairList<T extends Record<K, string>, K extends string>(
  value: unknown,
  keys: [K, K],
  fallback: T[]
): T[] {
  if (!Array.isArray(value)) return fallback
  const [a, b] = keys
  const items = value
    .filter((i): i is T => !!i && typeof i === 'object')
    .map((i) => ({ [a]: asString((i as T)[a], ''), [b]: asString((i as T)[b], '') }) as T)
    .filter((i) => i[a] || i[b])
  return items.length ? items : fallback
}

/** Enlaces internos válidos (href que empieza por "/" y con label). */
function asNavLinks(value: unknown, fallback: NavLink[]): NavLink[] {
  if (!Array.isArray(value)) return fallback
  const items = value
    .filter((i): i is NavLink => !!i && typeof i === 'object')
    .map((i) => ({ href: asString((i as NavLink).href, ''), label: asString((i as NavLink).label, '') }))
    .filter((i) => i.label && i.href.startsWith('/'))
  return items.length ? items : fallback
}

/** Aseguradoras aliadas: nombre obligatorio; logo/ratio/dark opcionales. */
function asPartners(value: unknown, fallback: Partner[]): Partner[] {
  if (!Array.isArray(value)) return fallback
  const items = value
    .filter((i): i is Partner => !!i && typeof i === 'object')
    .map((i) => {
      const p = i as Partner
      const ratioNum = typeof p.ratio === 'number' ? p.ratio : Number(p.ratio)
      const out: Partner = { name: asString(p.name, '') }
      const logo = asString(p.logo, '')
      if (logo) out.logo = logo
      if (Number.isFinite(ratioNum) && ratioNum > 0) out.ratio = ratioNum
      if (p.dark === true) out.dark = true
      return out
    })
    .filter((p) => p.name)
  return items.length ? items : fallback
}

/** URL https válida o cadena vacía (nunca rompe, nunca permite javascript:). */
function asHttpsUrl(value: unknown): string {
  if (typeof value !== 'string') return ''
  const v = value.trim()
  return v.startsWith('https://') ? v : ''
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
    partnersCount: asString(map[CONTENT_KEYS.partnersCount], '18'),
    aboutBullets: asStringList(map[CONTENT_KEYS.aboutBullets], [...ABOUT_BULLETS]),
    stats: asPairList<Stat, 'value' | 'label'>(map[CONTENT_KEYS.stats], ['value', 'label'], [
      ...TRUST_STATS,
    ]),
    processSteps: asPairList<ProcessStep, 'title' | 'body'>(
      map[CONTENT_KEYS.processSteps],
      ['title', 'body'],
      [...PROCESS_STEPS]
    ),
    team: asPairList<TeamMember, 'name' | 'role'>(map[CONTENT_KEYS.team], ['name', 'role'], [
      ...TEAM,
    ]),
  }
})

/** Aseguradoras aliadas resueltas (override `partners.list` sobre PARTNERS). */
export const getSitePartners = cache(async (tenantId: string): Promise<Partner[]> => {
  const map = await getContentMap(tenantId)
  return asPartners(map[CONTENT_KEYS.partners], [...PARTNERS])
})

/** Menús, pie y redes resueltos para el header y el footer. */
export const getSiteChrome = cache(async (tenantId: string): Promise<SiteChrome> => {
  const map = await getContentMap(tenantId)
  const social = (map[CONTENT_KEYS.social] ?? {}) as Partial<SocialLinks>
  return {
    navLinks: asNavLinks(map[CONTENT_KEYS.navLinks], [...NAV_LINKS]),
    footerServices: asNavLinks(map[CONTENT_KEYS.footerServices], DEFAULT_FOOTER_SERVICES),
    footerTagline: asString(map[CONTENT_KEYS.footerTagline], DEFAULT_FOOTER_TAGLINE),
    legalLine: asString(map[CONTENT_KEYS.legalLine], DEFAULT_FOOTER_LEGAL),
    social: {
      facebook: asHttpsUrl(social.facebook),
      instagram: asHttpsUrl(social.instagram),
      linkedin: asHttpsUrl(social.linkedin),
    },
  }
})

/** Imágenes resueltas (override subido sobre el default de PHOTO). */
export const getSiteImages = cache(async (tenantId: string): Promise<Record<PhotoSlot, string>> => {
  const map = await getContentMap(tenantId)
  return Object.fromEntries(
    PHOTO_SLOTS.map((slot) => [slot, asString(map[CONTENT_KEYS.image(slot)], PHOTO[slot])])
  ) as Record<PhotoSlot, string>
})
