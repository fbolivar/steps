import { redirect } from 'next/navigation'
import { getPortalContext, canEditContent } from '@/features/auth/services/session'
import {
  getSiteCopy,
  getSiteImages,
  getSitePartners,
  getSiteChrome,
  getSiteHeadings,
  getContentMap,
  CONTENT_KEYS,
  PHOTO_SLOTS,
  PHOTO_SLOT_LABELS,
  SECTION_HEADINGS,
} from '@/features/cms/services/content'
import { InstitutionalForm } from '@/features/cms/components/institutional-form'
import { PhilosophyForm } from '@/features/cms/components/philosophy-form'
import { SegmentsForm } from '@/features/cms/components/segments-form'
import { ContactAreasForm } from '@/features/cms/components/contact-areas-form'
import { ImageSlotForm } from '@/features/cms/components/image-slot-form'
import { PartnersForm } from '@/features/cms/components/partners-form'
import { MenusForm } from '@/features/cms/components/menus-form'
import { FooterForm } from '@/features/cms/components/footer-form'
import { HomeListsForm } from '@/features/cms/components/home-lists-form'
import { HeadingsForm } from '@/features/cms/components/headings-form'

export default async function ContenidoPage() {
  const ctx = await getPortalContext()
  if (!ctx) redirect('/login')
  if (!canEditContent(ctx.role)) redirect('/portal')

  const [copy, images, partners, chrome, headings, map] = await Promise.all([
    getSiteCopy(ctx.tenant.id),
    getSiteImages(ctx.tenant.id),
    getSitePartners(ctx.tenant.id),
    getSiteChrome(ctx.tenant.id),
    getSiteHeadings(ctx.tenant.id),
    getContentMap(ctx.tenant.id),
  ])

  const headingItems = SECTION_HEADINGS.map((s) => ({
    id: s.id,
    label: s.label,
    group: s.group,
    fields: [...s.fields],
    value: headings[s.id],
  }))

  return (
    <div className="mx-auto max-w-3xl space-y-10">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Contenido del sitio</h1>
        <p className="text-sm text-navy-600">
          Edita los textos del sitio público. Los cambios se publican al guardar.
        </p>
      </div>

      <Section title="Institucional" hint="Lema, misión y visión.">
        <InstitutionalForm
          tagline={copy.company.tagline}
          mision={copy.company.mision}
          vision={copy.company.vision}
        />
      </Section>

      <Section title="Filosofía" hint="Los pilares que se muestran en Nosotros.">
        <PhilosophyForm items={copy.company.filosofia} />
      </Section>

      <Section title="Segmentos" hint="Subtítulo de cada categoría de seguros.">
        <SegmentsForm
          personas={copy.segments.personas.subtitle}
          empresas={copy.segments.empresas.subtitle}
          colectivos={copy.segments.colectivos.subtitle}
        />
      </Section>

      <Section title="Contacto" hint="Buzones por área que aparecen en la página de contacto.">
        <ContactAreasForm areas={copy.contactAreas} />
      </Section>

      <Section title="Imágenes" hint="Fotos de portada y de secciones del sitio. Sube la tuya o restablece la de muestra.">
        <div className="grid gap-4 sm:grid-cols-2">
          {PHOTO_SLOTS.map((slot) => (
            <ImageSlotForm
              key={slot}
              slot={slot}
              label={PHOTO_SLOT_LABELS[slot]}
              currentUrl={images[slot]}
              isCustom={CONTENT_KEYS.image(slot) in map}
            />
          ))}
        </div>
      </Section>

      <Section title="Aseguradoras" hint="Aseguradoras: nombre, logo, orden y estilo. Aparecen en la página de Aseguradoras y en el carrusel de la home.">
        <PartnersForm partners={partners} count={copy.partnersCount} />
      </Section>

      <Section title="Encabezados de secciones" hint="Antetítulos, títulos e introducciones de cada sección de la home y de Nosotros.">
        <HeadingsForm sections={headingItems} />
      </Section>

      <Section title="Home — listas" hint="Puntos de Nosotros, estadísticas, pasos del proceso y equipo que se muestran en la home.">
        <HomeListsForm
          aboutBullets={copy.aboutBullets}
          stats={copy.stats}
          processSteps={copy.processSteps}
          team={copy.team}
        />
      </Section>

      <Section title="Menús" hint="Enlaces del menú superior y de la sección Seguros del pie. Las rutas deben empezar por «/».">
        <MenusForm nav={chrome.navLinks} services={chrome.footerServices} />
      </Section>

      <Section title="Pie: redes y legal" hint="Redes sociales, lema del pie y línea legal.">
        <FooterForm social={chrome.social} footerTagline={chrome.footerTagline} legal={chrome.legalLine} />
      </Section>
    </div>
  )
}

function Section({
  title,
  hint,
  children,
}: {
  title: string
  hint: string
  children: React.ReactNode
}) {
  return (
    <section className="rounded-2xl border border-steel bg-white p-6">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-navy-400">{title}</h2>
      <p className="mb-5 mt-1 text-sm text-navy-600">{hint}</p>
      {children}
    </section>
  )
}
