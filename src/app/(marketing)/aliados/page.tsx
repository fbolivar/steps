import type { Metadata } from 'next'
import { Container, Section } from '@/shared/components/layout-primitives'
import { PageHero } from '@/shared/components/page-hero'
import { PartnerLogo } from '@/features/site/components/partner-logo'
import { getActiveTenant } from '@/shared/lib/tenant'
import { getSiteImages, getSitePartners, getSiteCopy } from '@/features/cms/services/content'

export const metadata: Metadata = { title: 'Aliados' }

export default async function AliadosPage() {
  const tenant = await getActiveTenant()
  const [images, partners, copy] = await Promise.all([
    getSiteImages(tenant.id),
    getSitePartners(tenant.id),
    getSiteCopy(tenant.id),
  ])

  return (
    <>
      <PageHero
        eyebrow="Respaldo"
        title="Nuestras aseguradoras"
        subtitle={`Contamos con ${copy.partnersCount} aseguradoras, 2 afianzadoras y una asistencia en viaje, líderes en el mercado asegurador. Eso nos permite comparar y elegir la mejor alternativa para cada protección, sin necesidad de atarte a una sola compañía.`}
        photoSrc={images.aliados}
      />

      <Section>
        <Container>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {partners.map((p, i) => (
              <div
                key={p.logo ?? `${p.name}-${i}`}
                className="card-soft flex min-h-[136px] items-center justify-center p-5 text-center transition-colors hover:border-brand-accent/40"
              >
                <PartnerLogo partner={p} baseHeight={48} />
              </div>
            ))}
          </div>
        </Container>
      </Section>
    </>
  )
}
