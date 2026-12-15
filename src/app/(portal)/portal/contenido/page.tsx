import { redirect } from 'next/navigation'
import { getPortalContext, canEditContent } from '@/features/auth/services/session'
import {
  getSiteCopy,
  getSiteImages,
  getContentMap,
  CONTENT_KEYS,
  PHOTO_SLOTS,
  PHOTO_SLOT_LABELS,
} from '@/features/cms/services/content'
import { InstitutionalForm } from '@/features/cms/components/institutional-form'
import { PhilosophyForm } from '@/features/cms/components/philosophy-form'
import { SegmentsForm } from '@/features/cms/components/segments-form'
import { ContactAreasForm } from '@/features/cms/components/contact-areas-form'
import { ImageSlotForm } from '@/features/cms/components/image-slot-form'

export default async function ContenidoPage() {
  const ctx = await getPortalContext()
  if (!ctx) redirect('/login')
  if (!canEditContent(ctx.role)) redirect('/portal')

  const [copy, images, map] = await Promise.all([
    getSiteCopy(ctx.tenant.id),
    getSiteImages(ctx.tenant.id),
    getContentMap(ctx.tenant.id),
  ])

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
