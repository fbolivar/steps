import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowRight, Check, ChevronLeft } from 'lucide-react'
import { getActiveTenant } from '@/shared/lib/tenant'
import { getInsuranceLine } from '@/features/site/services/content'
import { WhatsAppButton } from '@/shared/components/whatsapp-button'
import { Container, Section } from '@/shared/components/layout-primitives'
import { PageHero } from '@/shared/components/page-hero'
import { photo } from '@/shared/lib/photos'
import { SEGMENTS, type SegmentSlug } from '@/shared/constants/site'

function isSegment(v: string): v is SegmentSlug {
  return v === 'personas' || v === 'empresas' || v === 'colectivos'
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ segment: string; slug: string }>
}): Promise<Metadata> {
  const { segment, slug } = await params
  if (!isSegment(segment)) return {}
  const tenant = await getActiveTenant()
  const line = await getInsuranceLine(tenant.id, slug)
  return line ? { title: line.name, description: line.short_description ?? undefined } : {}
}

const BENEFITS: Record<SegmentSlug, string[]> = {
  personas: [
    'Comparamos entre más de 15 aseguradoras por ti',
    'Un asesor real que te explica coberturas y exclusiones',
    'Acompañamiento en el proceso de reclamación',
    'Renovación y ajustes sin trámites engorrosos',
  ],
  empresas: [
    'Análisis de riesgos de tu operación',
    'Programas a la medida de tu sector',
    'Gestión centralizada de todas tus pólizas',
    'Soporte en siniestros con respaldo técnico',
  ],
  colectivos: [
    'Coberturas pensadas para grupos y afiliados',
    'Condiciones y tarifas según el tamaño del colectivo',
    'Administración centralizada de altas y bajas',
    'Acompañamiento a la organización y a sus integrantes',
  ],
}

export default async function LineDetailPage({
  params,
}: {
  params: Promise<{ segment: string; slug: string }>
}) {
  const { segment, slug } = await params
  if (!isSegment(segment)) notFound()

  const tenant = await getActiveTenant()
  const line = await getInsuranceLine(tenant.id, slug)
  if (!line || line.segment !== segment) notFound()

  const cotizarHref = `/cotizar?linea=${line.slug}&segmento=${segment}`

  return (
    <>
      <PageHero eyebrow={`Seguro de ${SEGMENTS[segment].slug}`} title={line.name} subtitle={line.short_description ?? undefined} photoSrc={photo(line.slug, 1600, 700)}>
        <Link
          href={`/seguros/${segment}`}
          className="mb-2 inline-flex items-center gap-1 text-sm text-white/60 hover:text-brand-accent"
        >
          <ChevronLeft className="h-4 w-4" />
          {SEGMENTS[segment].title}
        </Link>
      </PageHero>

      <Section>
        <Container className="grid gap-12 lg:grid-cols-[1.4fr_1fr]">
          <div>
            {/*
              Resumen del ramo: qué cubre ESTE producto. Solo aparece si la
              línea lo tiene cargado; los beneficios de abajo son los de la
              agencia y son iguales para todo el segmento.
            */}
            {line.highlights.length > 0 && (
              <div className="mb-12">
                <h2 className="text-2xl text-navy-900">Resumen del ramo</h2>
                <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                  {line.highlights.map((h) => (
                    <li key={h} className="card-soft flex items-start gap-3 p-4">
                      <span className="mt-1.5 h-2 w-2 shrink-0 bg-brand-accent" />
                      <span className="text-sm text-navy-700">{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <h2 className="text-2xl text-navy-900">¿Qué incluye trabajar con nosotros?</h2>
            <ul className="mt-6 space-y-4">
              {BENEFITS[segment].map((b) => (
                <li key={b} className="flex items-start gap-3">
                  <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-accent/20 text-brand-primary">
                    <Check className="h-4 w-4" />
                  </span>
                  <span className="text-navy-700">{b}</span>
                </li>
              ))}
            </ul>
            {line.body_mdx && (
              <div className="mt-8 space-y-4 leading-relaxed text-navy-700">
                {line.body_mdx.split(/\n\n+/).map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
            )}
          </div>

          <aside className="card-soft h-fit p-8">
            <h3 className="text-lg font-semibold text-navy-900">Cotiza {line.name}</h3>
            <p className="mt-2 text-sm text-navy-600">
              Déjanos tus datos y un asesor te contacta con la mejor alternativa. La cotización la gestiona siempre una
              persona, no un formulario automático.
            </p>
            <Link href={cotizarHref} className="btn-primary mt-6 w-full">
              Solicitar cotización <ArrowRight className="h-4 w-4" />
            </Link>
            <WhatsAppButton
              number={tenant.whatsapp_number}
              message={`Hola, quiero cotizar el seguro de ${line.name}.`}
              variant="outline"
              className="mt-3 w-full"
            />
          </aside>
        </Container>
      </Section>
    </>
  )
}
