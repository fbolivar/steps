import Link from 'next/link'
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ShieldCheck,
  Phone,
  FileText,
  Settings2,
  ShieldCheck as ShieldStep,
} from 'lucide-react'
import { SocialRow } from '@/shared/components/social-icons'
import { getActiveTenant } from '@/shared/lib/tenant'
import { getInsuranceLines } from '@/features/site/services/content'
import { WhatsAppButton } from '@/shared/components/whatsapp-button'
import { Container, Section, Eyebrow } from '@/shared/components/layout-primitives'
import { ImagePlaceholder } from '@/shared/components/image-placeholder'
import { PartnersMarquee } from '@/features/site/components/partners-marquee'
import { TestimonialsRotator } from '@/features/site/components/testimonials-rotator'
import { TeamAvatar } from '@/features/site/components/team-avatar'
import { FootprintWatermark } from '@/shared/components/brand-frame'
import { FootprintTrail } from '@/shared/components/footprint-trail'
import { photo } from '@/shared/lib/photos'
import { getSiteCopy, getSiteImages, getSitePartners } from '@/features/cms/services/content'

const STEP_ICONS = [FileText, Settings2, ShieldStep]

export default async function HomePage() {
  const tenant = await getActiveTenant()
  const [personas, copy, images, partners] = await Promise.all([
    getInsuranceLines(tenant.id, 'personas'),
    getSiteCopy(tenant.id),
    getSiteImages(tenant.id),
    getSitePartners(tenant.id),
  ])
  const services = personas.slice(0, 4)

  return (
    <>
      {/* ===== HERO ===== */}
      <section className="relative overflow-hidden">
        <ImagePlaceholder
          rounded="rounded-none"
          showLabel={false}
          src={images.hero}
          className="absolute inset-0"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-brand-primary via-brand-primary/90 to-brand-primary/40" />
        <FootprintWatermark />
        {/* "Cada paso deja una huella": el rastro avanza hacia el horizonte. */}
        <FootprintTrail />
        <Container className="relative py-24 lg:py-36">
          <div className="max-w-2xl animate-fade-up text-white">
            <Eyebrow onDark>Somos {tenant.nombre_comercial}</Eyebrow>
            <h1 className="mt-5 text-6xl leading-[0.95] sm:text-8xl">
              Protección para ti, siempre.
            </h1>
            <p className="mt-4 font-display text-xl uppercase tracking-display text-brand-soft">
              Cada paso deja una huella, nosotros la protegemos
            </p>
            <p className="mt-6 max-w-lg text-lg text-white/75">{copy.company.mision}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/nosotros" className="btn-accent">
                Conócenos <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/cotizar" className="btn-outline border-white/30 text-white hover:bg-white/10">
                Cotizar ahora
              </Link>
            </div>
          </div>
        </Container>
      </section>

      {/* ===== STATS ===== */}
      <Section className="py-14">
        <Container className="grid items-center gap-8 md:grid-cols-2">
          <h2 className="text-2xl font-bold text-navy-900 sm:text-3xl">
            Servicio excepcional, compromiso inquebrantable, siempre para ti.
          </h2>
          <dl className="grid grid-cols-3 gap-6">
            {copy.stats.map((s) => (
              <div key={s.label}>
                <dt className="font-display text-4xl text-brand-accent sm:text-5xl">{s.value}</dt>
                <dd className="mt-1 text-xs text-navy-600">{s.label}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </Section>

      {/* ===== ABOUT ===== */}
      <Section variant="mist">
        <Container className="grid items-center gap-12 lg:grid-cols-2">
          <ImagePlaceholder src={images.about} className="aspect-[4/3] w-full" />
          <div>
            <Eyebrow>Nosotros</Eyebrow>
            <h2 className="mt-4 text-3xl font-bold text-navy-900 sm:text-4xl">Porque tu tranquilidad importa</h2>
            <p className="mt-4 text-navy-600">{copy.company.vision}</p>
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
            <div className="mt-8 flex flex-wrap items-center gap-5">
              <Link href="/nosotros" className="btn-primary">
                Conócenos
              </Link>
              <div className="rounded-2xl bg-brand-primary px-6 py-4 text-white">
                <p className="font-display text-3xl">+15</p>
                <p className="text-xs text-white/70">Aseguradoras aliadas</p>
              </div>
            </div>
          </div>
        </Container>
      </Section>

      {/* ===== SEGMENTOS ===== */}
      <Section>
        <Container>
          <div className="mx-auto max-w-2xl text-center">
            <Eyebrow>Para quién aseguramos</Eyebrow>
            <h2 className="mt-4 text-3xl font-bold text-navy-900 sm:text-4xl">
              Soluciones para cada necesidad
            </h2>
            <p className="mt-4 text-navy-600">
              Personas, empresas y grupos: elige por dónde empezar.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {Object.values(copy.segments).map((seg) => (
              <Link
                key={seg.slug}
                href={`/seguros/${seg.slug}`}
                className="card-soft group overflow-hidden transition-shadow hover:shadow-card"
              >
                <ImagePlaceholder src={images[seg.slug]} className="aspect-[16/10] w-full" />
                <div className="p-6">
                  <h3 className="text-xl font-semibold text-navy-900">{seg.title}</h3>
                  <p className="mt-2 text-sm text-navy-600">{seg.subtitle}</p>
                  <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-primary">
                    Ver seguros{' '}
                    <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </Container>
      </Section>

      {/* ===== SERVICES ===== */}
      <Section variant="mist">
        <Container>
          <div className="mx-auto max-w-2xl text-center">
            <Eyebrow>Seguros destacados</Eyebrow>
            <h2 className="mt-4 text-3xl font-bold text-navy-900 sm:text-4xl">
              Seguros confiables, cuando los necesites
            </h2>
            <p className="mt-4 text-navy-600">
              Comparamos entre {copy.partnersCount} aseguradoras para encontrar la protección que se
              ajusta a ti.
            </p>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2">
            {services.map((line) => (
              <Link
                key={line.id}
                href={`/seguros/${line.segment}/${line.slug}`}
                className="card-soft group flex gap-4 p-4 transition-shadow hover:shadow-card"
              >
                <ImagePlaceholder src={photo(line.slug, 400, 400)} className="h-28 w-28 shrink-0" />
                <div className="flex flex-1 flex-col">
                  <span className="mb-1 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-brand-accent/10 text-brand-accent">
                    <ShieldCheck className="h-4 w-4" />
                  </span>
                  <h3 className="font-semibold text-navy-900">{line.name}</h3>
                  <p className="mt-1 line-clamp-2 flex-1 text-sm text-navy-600">{line.short_description}</p>
                  <span className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-brand-primary">
                    Conocer más <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>

          <div className="mt-10 text-center">
            <Link href="/seguros/personas" className="btn-primary">
              Ver más seguros <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </Container>
      </Section>

      {/* ===== TESTIMONIALS + PARTNERS ===== */}
      <Section>
        <Container className="grid gap-10 lg:grid-cols-2">
          <div>
            <Eyebrow>Testimonios</Eyebrow>
            <h2 className="mt-4 text-3xl font-bold text-navy-900 sm:text-4xl">Vidas protegidas, clientes felices</h2>
            <p className="mt-4 max-w-md text-navy-600">
              La confianza de quienes protegemos es nuestro mejor respaldo.
            </p>
            <div className="mt-6 flex items-center gap-3">
              <div className="flex -space-x-2">
                {[0, 1, 2, 3].map((i) => (
                  <span key={i} className="h-8 w-8 rounded-full bg-brand-accent/30 ring-2 ring-mist" />
                ))}
              </div>
              <span className="text-sm font-semibold text-navy-900">+ clientes satisfechos</span>
            </div>
          </div>
          <TestimonialsRotator />
        </Container>

        <div className="mt-14">
          <Container>
            <p className="text-center text-xs font-semibold uppercase tracking-[0.2em] text-navy-400">
              Nuestros aliados aseguradores
            </p>
          </Container>
          {/* A ancho completo: el carrusel se ve mejor sin los márgenes del contenedor. */}
          <div className="mt-6">
            <PartnersMarquee partners={partners} />
          </div>
          <Container className="mt-6 text-center">
            <Link
              href="/aliados"
              className="inline-flex items-center gap-1 text-sm font-semibold text-brand-accent hover:underline"
            >
              Ver las {copy.partnersCount} aseguradoras <ArrowUpRight className="h-4 w-4" />
            </Link>
          </Container>
        </div>
      </Section>

      {/* ===== TEAM ===== */}
      <Section variant="mist">
        <Container>
          <div className="mx-auto max-w-2xl text-center">
            <Eyebrow>Nuestro equipo</Eyebrow>
            <h2 className="mt-4 text-3xl font-bold text-navy-900 sm:text-4xl">Asesoría profesional, trato cercano</h2>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {copy.team.map((m, i) => (
              <div key={`${m.name}-${i}`} className="card-soft overflow-hidden text-center">
                <TeamAvatar member={m} index={i} />
                <div className="p-4">
                  <p className="font-semibold text-navy-900">{m.name}</p>
                  <p className="text-xs text-navy-400">{m.role}</p>
                  <SocialRow className="mt-3 flex justify-center gap-3 text-navy-400" iconClass="h-4 w-4" />
                </div>
              </div>
            ))}
          </div>
        </Container>
      </Section>

      {/* ===== HOW WE WORK ===== */}
      <Section>
        <Container className="grid items-center gap-12 lg:grid-cols-2">
          <div className="relative">
            <ImagePlaceholder src={images.advisory} className="aspect-[4/3] w-full" />
            <div className="absolute -bottom-5 left-5 flex items-center gap-3 rounded-2xl bg-brand-primary px-5 py-3 text-white shadow-card">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15">
                <Phone className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[0.65rem] uppercase tracking-wide text-white/60">Estamos para ti</p>
                <p className="text-sm font-semibold">{tenant.whatsapp_number ?? 'Escríbenos por WhatsApp'}</p>
              </div>
            </div>
          </div>
          <div>
            <Eyebrow>Cómo trabajamos</Eyebrow>
            <h2 className="mt-4 text-3xl font-bold text-navy-900 sm:text-4xl">Asegurarte es fácil</h2>
            <p className="mt-4 text-navy-600">Tres pasos y un asesor humano de principio a fin.</p>
            <div className="mt-8 space-y-6">
              {copy.processSteps.map((step, i) => {
                const Icon = STEP_ICONS[i] ?? ShieldStep
                return (
                  <div key={`${step.title}-${i}`} className="flex gap-4">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-accent/10 text-brand-accent">
                      <Icon className="h-5 w-5" />
                    </span>
                    <div>
                      <h3 className="font-semibold text-navy-900">
                        {i + 1}. {step.title}
                      </h3>
                      <p className="mt-1 text-sm text-navy-600">{step.body}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </Container>
      </Section>

      {/* ===== CTA BAND (foto) ===== */}
      <section className="relative overflow-hidden">
        <ImagePlaceholder rounded="rounded-none" showLabel={false} src={images.ctaBand} className="absolute inset-0" />
        <div className="absolute inset-0 bg-brand-primary/85" />
        <FootprintWatermark />
        <Container className="relative py-20 text-center text-white">
          <h2 className="mx-auto max-w-2xl text-3xl font-bold sm:text-4xl">
            {tenant.nombre_comercial}, protegiéndote siempre
          </h2>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <WhatsAppButton number={tenant.whatsapp_number} label="Contactar asesor" variant="accent" />
            <Link href="/cotizar" className="btn-outline border-white/30 text-white hover:bg-white/10">
              Cotizar cobertura
            </Link>
          </div>
        </Container>
      </section>

      {/* ===== FINAL CTA ===== */}
      <Section className="pt-0">
        <Container>
          <div className="brand-gradient relative overflow-hidden rounded-3xl">
            <FootprintWatermark />
            <div className="relative grid items-center gap-6 md:grid-cols-2">
              <ImagePlaceholder src={images.finalCta} showLabel={false} rounded="rounded-none" className="h-full min-h-[220px] w-full" />
              <div className="p-8 text-white sm:p-12">
                <h2 className="text-3xl font-bold sm:text-4xl">Protege lo que más importa</h2>
                <p className="mt-3 text-white/70">
                  Cuéntanos qué necesitas asegurar y un asesor te contacta con la mejor alternativa.
                </p>
                <Link href="/cotizar" className="btn-accent mt-6">
                  Empezar ahora <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </Container>
      </Section>
    </>
  )
}
