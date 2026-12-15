import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { getActiveTenant } from '@/shared/lib/tenant'
import { getInsuranceLines } from '@/features/site/services/content'
import { ProductLineCard } from '@/features/site/components/product-line-card'
import { WhatsAppButton } from '@/shared/components/whatsapp-button'
import { Container, Section } from '@/shared/components/layout-primitives'
import { PageHero } from '@/shared/components/page-hero'
import { getSiteCopy, getSiteImages } from '@/features/cms/services/content'
import { SEGMENTS, type SegmentSlug } from '@/shared/constants/site'

function isSegment(v: string): v is SegmentSlug {
  return v === 'personas' || v === 'empresas' || v === 'colectivos'
}

const SEGMENT_EYEBROW: Record<SegmentSlug, string> = {
  personas: 'Personas y familias',
  empresas: 'Empresas y cooperativas',
  colectivos: 'Pólizas colectivas',
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ segment: string }>
}): Promise<Metadata> {
  const { segment } = await params
  if (!isSegment(segment)) return { title: 'Seguros' }
  return { title: SEGMENTS[segment].title }
}

export default async function SegmentPage({ params }: { params: Promise<{ segment: string }> }) {
  const { segment } = await params
  if (!isSegment(segment)) notFound()

  const meta = SEGMENTS[segment]
  const tenant = await getActiveTenant()
  const [lines, copy, images] = await Promise.all([
    getInsuranceLines(tenant.id, segment),
    getSiteCopy(tenant.id),
    getSiteImages(tenant.id),
  ])

  return (
    <>
      <PageHero
        eyebrow={SEGMENT_EYEBROW[segment]}
        title={meta.title}
        subtitle={copy.segments[segment].subtitle}
        photoSrc={images[segment]}
      />

      <Section variant="mist">
        <Container>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {lines.map((line) => (
              <ProductLineCard key={line.id} line={line} />
            ))}
          </div>

          <div className="mt-14 flex flex-col items-center justify-between gap-4 rounded-3xl bg-brand-primary p-8 text-white sm:flex-row sm:p-10">
            <p className="text-lg font-semibold">¿No encuentras lo que buscas? Tenemos más soluciones.</p>
            <div className="flex gap-3">
              <Link href="/cotizar" className="btn-accent">
                Cotizar <ArrowRight className="h-4 w-4" />
              </Link>
              <WhatsAppButton
                number={tenant.whatsapp_number}
                variant="outline"
                className="border-white/30 text-white hover:bg-white/10"
              />
            </div>
          </div>
        </Container>
      </Section>
    </>
  )
}
