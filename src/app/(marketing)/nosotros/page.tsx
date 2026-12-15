import type { Metadata } from 'next'
import Link from 'next/link'
import { Target, Eye, Heart, ArrowRight, Check } from 'lucide-react'
import { Container, Section, Eyebrow } from '@/shared/components/layout-primitives'
import { PageHero } from '@/shared/components/page-hero'
import { ImagePlaceholder } from '@/shared/components/image-placeholder'
import { WhatsAppButton } from '@/shared/components/whatsapp-button'
import { getActiveTenant } from '@/shared/lib/tenant'
import { getSiteCopy, getSiteImages, getSiteHeadings } from '@/features/cms/services/content'

export const metadata: Metadata = { title: 'Nosotros' }

export default async function NosotrosPage() {
  const tenant = await getActiveTenant()
  const [copy, images, h] = await Promise.all([
    getSiteCopy(tenant.id),
    getSiteImages(tenant.id),
    getSiteHeadings(tenant.id),
  ])
  const { company } = copy

  return (
    <>
      <PageHero
        eyebrow="Quiénes somos"
        title={`Somos ${tenant.nombre_comercial}: protegemos lo que construyes. Acompañamos lo que viene.`}
        subtitle={`En ${tenant.nombre_comercial} entendemos que detrás de cada decisión hay proyectos, patrimonio y futuro. Por eso combinamos experiencia, conocimiento y cercanía para ofrecer soluciones de protección que evolucionan contigo.`}
        photoSrc={images.nosotros}
      />

      {/* Promesa + esencia en una sola sección, para no duplicar el espaciado */}
      <Section className="pt-12 sm:pt-16">
        <Container>
          <div className="mx-auto max-w-3xl text-center">
            <Eyebrow>{h['about.promesa'].eyebrow}</Eyebrow>
            <h2 className="mt-4 text-3xl font-bold text-navy-900 sm:text-4xl">
              {h['about.promesa'].title}
            </h2>
          </div>
          <div className="mx-auto mt-6 max-w-3xl space-y-4 text-navy-600">
            <p>
              En {tenant.nombre_comercial} creemos que proteger no es simplemente
              contratar una póliza. Es entender cada riesgo, anticiparnos a lo que
              puede pasar y acompañar a nuestros clientes cuando realmente nos
              necesitan.
            </p>
            <p>
              Somos una agencia de seguros especializada en brindar soluciones para
              personas y empresas, respaldada por un equipo con amplia experiencia en
              el sector asegurador y una sólida red de compañías aliadas.
            </p>
            <p>
              Nuestro propósito es sencillo: que cada cliente tenga la tranquilidad de
              saber que detrás de cada póliza hay un equipo que conoce su riesgo,
              entiende sus necesidades y está presente en cada paso.
            </p>
          </div>
        </Container>

        {/* Intro con foto + bullets */}
        <Container className="mt-16 grid items-center gap-12 lg:grid-cols-2">
          <ImagePlaceholder src={images.about} className="aspect-[4/3] w-full" />
          <div>
            <Eyebrow>{h['about.esencia'].eyebrow}</Eyebrow>
            <h2 className="mt-4 text-3xl font-bold text-navy-900 sm:text-4xl">
              {h['about.esencia'].title}
            </h2>
            <p className="mt-4 text-navy-600">{company.mision}</p>
            <ul className="mt-6 space-y-3">
              {copy.aboutBullets.map((b) => (
                <li key={b} className="flex items-center gap-3 text-navy-700">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-brand-accent/15 text-brand-accent">
                    <Check className="h-4 w-4" />
                  </span>
                  {b}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/cotizar" className="btn-primary">
                Cotizar ahora <ArrowRight className="h-4 w-4" />
              </Link>
              <WhatsAppButton number={tenant.whatsapp_number} variant="outline" />
            </div>
          </div>
        </Container>

        {/* Entendemos. Asesoramos. Protegemos. */}
        <Container className="mt-14 border-t border-steel pt-12">
          <div className="mx-auto max-w-4xl text-center">
            <h3 className="text-2xl font-bold text-navy-900 sm:text-3xl">
              {h['about.entendemos'].title}
            </h3>
            <p className="mt-3 text-lg font-medium text-navy-700">
              {h['about.entendemos'].intro}
            </p>
          </div>
          <div className="mx-auto mt-8 grid max-w-4xl gap-6 text-navy-600 md:grid-cols-2">
            <p>
              Analizamos las necesidades de cada persona y cada empresa para diseñar
              programas de seguros que combinen protección, eficiencia y respaldo,
              buscando siempre las mejores alternativas disponibles en el mercado.
            </p>
            <p>
              Nuestro trabajo no termina cuando se emite una póliza. Acompañamos a
              nuestros clientes durante toda su vigencia y, especialmente, cuando llega
              el momento de utilizarla.
            </p>
          </div>
          <p className="mx-auto mt-8 max-w-3xl text-center text-lg font-semibold text-navy-900">
            Porque una póliza importa. Pero el respaldo detrás de ella importa aún más.
          </p>
        </Container>
      </Section>

      {/* Misión / Visión */}
      <Section variant="mist">
        <Container className="grid gap-6 md:grid-cols-2">
          <div className="card-soft p-8">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-brand-accent/10 text-brand-accent">
              <Target className="h-6 w-6" />
            </span>
            <h2 className="mt-5 text-2xl font-bold text-navy-900">Misión</h2>
            <p className="mt-3 text-navy-600">{company.mision}</p>
          </div>
          <div className="card-soft p-8">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-brand-accent/10 text-brand-accent">
              <Eye className="h-6 w-6" />
            </span>
            <h2 className="mt-5 text-2xl font-bold text-navy-900">Visión</h2>
            <p className="mt-3 text-navy-600">{company.vision}</p>
          </div>
        </Container>
      </Section>

      {/* Filosofía */}
      <Section>
        <Container>
          <div className="mx-auto max-w-2xl text-center">
            <Eyebrow>{h['about.filosofia'].eyebrow}</Eyebrow>
            <h2 className="mt-4 text-3xl font-bold text-navy-900 sm:text-4xl">
              {h['about.filosofia'].title}
            </h2>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {company.filosofia.map((f) => (
              <div key={f.title} className="card-soft p-6">
                <Heart className="h-7 w-7 text-brand-accent" />
                <h3 className="mt-4 text-lg font-semibold text-navy-900">{f.title}</h3>
                <p className="mt-2 text-sm text-navy-600">{f.body}</p>
              </div>
            ))}
          </div>
        </Container>
      </Section>
    </>
  )
}
