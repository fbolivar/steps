/** Navegación principal del sitio informativo. */
export const NAV_LINKS = [
  { href: '/nosotros', label: 'Nosotros' },
  { href: '/seguros/personas', label: 'Personas' },
  { href: '/seguros/empresas', label: 'Empresas' },
  { href: '/seguros/colectivos', label: 'Colectivos' },
  { href: '/aliados', label: 'Aseguradoras' },
  { href: '/contacto', label: 'Contacto' },
] as const

/** Aseguradoras y aliados que representa STEPS (sección 1 del brief). */
/**
 * Aseguradoras.
 *
 * `logo` es el archivo dentro de `/public/logos` CON extensión. Si se omite —o
 * si el archivo no carga— la tarjeta muestra el nombre en texto, así el
 * listado nunca se ve roto. Publicar un logotipo es dejar el archivo y
 * apuntarlo aquí. Ver `public/logos/README.md`.
 */
export type Partner = {
  name: string
  logo?: string
  /**
   * Proporcion ancho/alto del archivo. La usa <PartnerLogo/> para igualar el
   * area visual entre logos compactos y alargados. Se mide con:
   *   node -e "..." | o revisa public/logos/README.md
   */
  ratio?: number
  /**
   * El archivo es un logotipo de color claro pensado para fondo oscuro (texto
   * blanco/naranja sobre negro). Se renderiza dentro de una cápsula oscura para
   * que lea nítido sobre las tarjetas blancas, en vez de verse como un recuadro.
   */
  dark?: boolean
}

export const PARTNERS: readonly Partner[] = [
  { name: 'Seguros Bolívar', logo: 'seguros-bolivar.png', ratio: 3.42 },
  { name: 'HDI', logo: 'hdi.svg', ratio: 1.47 },
  { name: 'Sura', logo: 'sura.svg', ratio: 2.9 },
  { name: 'Zurich', logo: 'zurich.svg', ratio: 4.12 },
  { name: 'AXA Colpatria', logo: 'axa-colpatria.png', ratio: 1.98 },
  { name: 'Liberty', logo: 'liberty.png', ratio: 2.0 },
  { name: 'Seguros del Estado', logo: 'seguros-del-estado.png', ratio: 3.63 },
  { name: 'Seguros Mundial', logo: 'seguros-mundial.png', ratio: 4.39 },
  { name: 'Aseguradora Solidaria', logo: 'aseguradora-solidaria.svg', ratio: 3.2 },
  { name: 'Cesce', logo: 'cesce.svg', ratio: 2.63 },
  { name: 'SBS', logo: 'sbs.png', ratio: 2.91 },
  { name: 'Afiancol', logo: 'afiancol.png', ratio: 2.98 },
  { name: 'Equidad', logo: 'equidad.png', ratio: 2.79 },
  { name: 'Colmena Seguros', logo: 'colmena-seguros.png', ratio: 2.75 },
  { name: 'Confianza', logo: 'confianza.png', ratio: 3.21 },
  { name: 'Previsora', logo: 'previsora.png', ratio: 5.94 },
  { name: 'Grancolombiana de Fianzas', logo: 'grancolombiana-fianzas.png', ratio: 3.04, dark: true },
  { name: 'Colmédica', logo: 'colmedica.png', ratio: 5.48 },
  { name: 'Qualitas Assistance', logo: 'qualitas-assistance.png', ratio: 2.39 },
  { name: 'Quálitas Seguros', logo: 'qualitas-seguros.png', ratio: 0.71 },
  { name: 'BMI', logo: 'bmi.png', ratio: 2.52 },
] as const

/** Propuesta de valor / textos institucionales (reescritos, tono directo). */
export const COMPANY = {
  tagline: 'Tranquilidad y protección con soluciones de seguros a tu medida.',
  mision:
    'Proteger el patrimonio, los proyectos y la tranquilidad de nuestros clientes ' +
    'mediante una asesoría especializada, cercana y transparente, conectándolos con ' +
    'soluciones aseguradoras que respondan verdaderamente a sus necesidades.',
  vision:
    'Consolidarnos como una agencia de seguros referente en Colombia por nuestra ' +
    'excelencia técnica, capacidad de servicio y cercanía con nuestros clientes, ' +
    'construyendo relaciones de largo plazo basadas en confianza y resultados.',
  filosofia: [
    {
      title: 'Experiencia',
      body: 'Conocemos el mercado asegurador y utilizamos nuestra experiencia para encontrar soluciones adecuadas para cada riesgo.',
    },
    {
      title: 'Cercanía',
      body: 'Detrás de STEPS hay personas. Por eso nuestros clientes siempre encuentran un equipo dispuesto a escuchar, asesorar y responder.',
    },
    {
      title: 'Transparencia',
      body: 'Explicamos las coberturas, condiciones y alternativas con claridad para que cada decisión sea informada.',
    },
    {
      title: 'Acompañamiento',
      body: 'Estamos presentes desde el análisis inicial y la contratación hasta las renovaciones y la atención de siniestros.',
    },
  ],
} as const

/**
 * Buzones por area. Se muestran en /contacto para que cada consulta llegue
 * directo a quien corresponde, sin pasar por un unico correo general.
 */
export const CONTACT_AREAS = [
  { area: 'Gerencia', email: 'gerencia@stepseguros.com' },
  { area: 'Individuales', email: 'asistente@stepseguros.com' },
  { area: 'Empresariales', email: 'tecnico@stepseguros.com' },
  { area: 'Cumplimiento', email: 'cumplimiento@stepseguros.com' },
] as const

export const SEGMENTS = {
  personas: {
    slug: 'personas',
    title: 'Seguros para personas',
    subtitle: 'Protege lo que más importa: tu vida, tu salud, tu hogar y tu tranquilidad.',
  },
  empresas: {
    slug: 'empresas',
    title: 'Seguros para empresas',
    subtitle: 'Gestión integral de riesgos para tu operación, tu equipo y tu patrimonio.',
  },
  colectivos: {
    slug: 'colectivos',
    title: 'Seguros colectivos',
    subtitle: 'Protección en grupo para los integrantes de tu empresa, cooperativa o asociación.',
  },
} as const

export type SegmentSlug = keyof typeof SEGMENTS

// --- Contenido placeholder (reemplazable por el cliente / CMS-lite) ---

export const ABOUT_BULLETS = [
  'Protección integral y a tu medida',
  'Planes personalizables por línea',
  'Atención de siniestros y soporte experto',
] as const

export const TRUST_STATS = [
  { value: '15+', label: 'Aseguradoras' },
  { value: '30+', label: 'Líneas de producto' },
  { value: '1 a 1', label: 'Asesoría personal' },
] as const

export const PROCESS_STEPS = [
  { title: 'Cotiza', body: 'Cuéntanos qué necesitas asegurar en un formulario simple.' },
  { title: 'Personaliza', body: 'Un asesor compara aseguradoras y arma tu mejor opción.' },
  { title: 'Protégete', body: 'Emitimos tu póliza y te acompañamos ante cualquier siniestro.' },
] as const

// Equipo — fotos y datos reales los aporta el cliente.
/**
 * Equipo. Mientras no haya fotos del personal, cada persona se muestra con un
 * avatar de marca (sus iniciales sobre el degradado corporativo). Se descarta
 * a proposito usar retratos de banco de imagenes: serian caras de personas
 * ajenas presentadas como el equipo de STEPS.
 *
 * Cuando lleguen las fotos, basta con anadir `photo: 'archivo.jpg'` (en
 * /public/img) y <TeamAvatar/> la usa en vez de las iniciales.
 */
export type TeamMember = { name: string; role: string; photo?: string }

export const TEAM: readonly TeamMember[] = [
  { name: 'Paula Moreno', role: 'Asesor Líder' },
  { name: 'Katherine Buitrago', role: 'Asesor 2' },
  { name: 'Andrea Bolaños', role: 'Asesor 3' },
  { name: 'Robert Hernández', role: 'Experto Cumplimiento' },
] as const

/**
 * Testimonios. OJO: son textos GENÉRICOS de ejemplo, no citas reales de
 * clientes. Sirven para que la sección no quede vacía mientras se recogen
 * testimonios verdaderos; conviene reemplazarlos antes de una campaña.
 * Por eso los autores son perfiles ("Cliente · Seguro de auto"), no personas
 * con nombre y apellido.
 */
export type Testimonial = { quote: string; author: string; role: string }

export const TESTIMONIALS: readonly Testimonial[] = [
  {
    quote:
      'Cuando tuve la emergencia, su equipo me acompañó en todo el proceso del reclamo: rápidos, claros y muy humanos.',
    author: 'Cliente',
    role: 'Seguro de salud',
  },
  {
    quote:
      'Me explicaron qué cubría y qué no cubría la póliza antes de firmar. Es la primera vez que entiendo lo que estoy contratando.',
    author: 'Cliente',
    role: 'Seguro de vida',
  },
  {
    quote:
      'Compararon varias aseguradoras y me mostraron las diferencias sin presionarme. Terminé pagando menos por mejor cobertura.',
    author: 'Cliente',
    role: 'Seguro de auto',
  },
  {
    quote:
      'Tuve un siniestro en el apartamento un domingo y aun así me respondieron. Saber que hay alguien al otro lado cambia todo.',
    author: 'Cliente',
    role: 'Seguro de hogar',
  },
  {
    quote:
      'Nos armaron el programa de seguros de la empresa por líneas y con un solo interlocutor. Nos ahorró muchísimo tiempo de gestión.',
    author: 'Cliente empresarial',
    role: 'Seguros corporativos',
  },
  {
    quote:
      'Renovar dejó de ser un dolor de cabeza: me avisan con tiempo y me llega la comparación lista para decidir.',
    author: 'Cliente',
    role: 'Renovación de póliza',
  },
  {
    quote:
      'Buscábamos cubrir a nuestra base social y nos propusieron una solución hecha a la medida de la cooperativa.',
    author: 'Cliente institucional',
    role: 'Cooperativas',
  },
] as const


/**
 * Interruptores de la interfaz pública.
 *
 * Existen para poder apagar una pieza sin borrar su código ni dejarlo
 * comentado: el código sigue vivo, compilando y bajo el linter, y volver a
 * encenderlo es cambiar un `false` por `true` aquí. Un bloque comentado, en
 * cambio, se pudre en silencio hasta que ya no compila.
 */
export const FEATURES = {
  /**
   * Widget de chat con IA (esquina inferior derecha del sitio público).
   * Apagado a petición del cliente. El endpoint `/api/chat` sigue existiendo
   * y funcionando; lo que se oculta es el punto de entrada.
   */
  chat: false,

  /**
   * Enlace «Portal de agentes» en la barra superior, el menú móvil y el pie.
   * Apagado: el portal es para el equipo interno. `/login` sigue siendo
   * accesible por URL directa —y ya estaba marcada como noindex—, así que
   * esto no es una medida de seguridad, solo deja de anunciarlo al visitante.
   */
  portalLink: false,
} as const
