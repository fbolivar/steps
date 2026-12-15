-- ============================================================================
-- Catálogo STEPS: descripciones nuevas del cliente (short + body_mdx),
-- ramos nuevos y creación del segmento "colectivos".
-- Migración 0017  (requiere 0016: valor de enum 'colectivos')
--
-- - Reescribe short_description (tarjeta) y llena body_mdx (detalle) de los
--   ramos con copy nuevo. body_mdx usa doble salto de línea entre párrafos;
--   el detalle los parte en <p> separados.
-- - Mueve los dos ramos colectivos existentes (vida-empresarial, salud-colectiva)
--   al segmento 'colectivos' y crea 'colectivo-autos'.
-- - Crea ramos de empresa nuevos: cauciones-judiciales, todo-riesgo-construccion,
--   multirriesgo.
-- ============================================================================

-- Tenant STEPS
do $$
declare
  v_tenant uuid := (select id from public.tenants where slug = 'steps');
begin

  -- ===================== PERSONAS =====================
  update public.insurance_lines set
    short_description = 'Respaldo financiero para quienes más quieres ante lo inesperado.',
    body_mdx = 'Protege económicamente a quienes más quieres y bríndales un respaldo financiero ante situaciones inesperadas. Además, existen productos que ofrecen coberturas durante la vida del asegurado frente a eventualidades como enfermedades, incapacidades y accidentes, proporcionando tranquilidad y seguridad para ti y tus seres queridos.'
  where tenant_id = v_tenant and slug = 'vida';

  update public.insurance_lines set
    short_description = 'Acceso a servicios médicos cuando tú y tu familia más lo necesitan.',
    body_mdx = 'Cuida tu bienestar y el de tu familia con una protección que te permita acceder a servicios médicos cuando más los necesites. Un seguro de salud te brinda respaldo ante enfermedades, accidentes y situaciones inesperadas, con alternativas de atención que se adaptan a tus necesidades. Porque cuidar tu salud hoy es proteger tu tranquilidad y la de quienes más quieres.'
  where tenant_id = v_tenant and slug = 'salud';

  update public.insurance_lines set
    short_description = 'Respaldo ante accidentes y enfermedades de tu mascota.',
    body_mdx = 'Protege a esos compañeros que llenan tu vida de amor y momentos inolvidables. Un seguro de mascotas te permite contar con respaldo ante accidentes, enfermedades y otras situaciones inesperadas, ayudándote a cuidar su bienestar. Porque ellos también son parte de tu familia y merecen estar protegidos.'
  where tenant_id = v_tenant and slug = 'mascotas';

  update public.insurance_lines set
    short_description = 'Protección médica más allá de las fronteras.',
    body_mdx = 'Explora el mundo con la tranquilidad de contar con protección más allá de las fronteras. Según el plan contratado, un seguro internacional puede brindarte acceso a servicios médicos y respaldo ante emergencias, accidentes y otros imprevistos durante tus viajes o estadías en el exterior. Disfruta cada destino sabiendo que tu bienestar también viaja contigo.'
  where tenant_id = v_tenant and slug = 'salud-internacional';

  update public.insurance_lines set
    short_description = 'Asistencia y respaldo ante imprevistos durante tus viajes.',
    body_mdx = 'Viaja con la tranquilidad de contar con protección más allá de las fronteras. Según el plan contratado, un seguro de viaje puede brindarte acceso a servicios médicos y respaldo ante emergencias, accidentes y otros imprevistos durante tus viajes o estadías en el exterior. Disfruta cada destino sabiendo que tu bienestar también viaja contigo.'
  where tenant_id = v_tenant and slug = 'viaje';

  update public.insurance_lines set
    short_description = 'Respaldo ante incendios, robos y daños en tu vivienda.',
    body_mdx = 'Protege el espacio donde construyes tus mejores recuerdos y el patrimonio que has formado con esfuerzo. Un seguro de hogar te brinda respaldo económico ante eventos inesperados como incendios, robos, daños y otros riesgos que puedan afectar tu vivienda y tus bienes. Porque proteger tu hogar es cuidar la tranquilidad y seguridad de tu familia.'
  where tenant_id = v_tenant and slug = 'hogar';

  update public.insurance_lines set
    short_description = 'Respaldo ante accidentes, robos y daños de tu vehículo.',
    body_mdx = 'Protege tu vehículo y la inversión que representa para ti. Un seguro de autos te brinda respaldo ante accidentes, robos, daños y otras situaciones inesperadas, con alternativas de cobertura que te ayudan a proteger tu patrimonio y afrontar los imprevistos del camino. Conduce con la tranquilidad de saber que cuentas con protección cuando más la necesitas.'
  where tenant_id = v_tenant and slug = 'auto';

  update public.insurance_lines set
    short_description = 'Planifica y respalda la educación de tus hijos.',
    body_mdx = 'Construye desde hoy las oportunidades del mañana. Un seguro educativo te permite planificar y respaldar los recursos destinados a la formación de tus hijos, de acuerdo con las condiciones del producto contratado, ayudándote a prepararte para los retos económicos del futuro. Porque invertir en su educación es proteger sus sueños y abrirles las puertas a nuevas oportunidades.'
  where tenant_id = v_tenant and slug = 'educativo';

  update public.insurance_lines set
    short_description = 'Apoyo para los servicios funerarios y los gastos asociados.',
    body_mdx = 'Brinda tranquilidad y respaldo a tu familia en los momentos más difíciles. Un seguro de exequias permite contar con apoyo para los servicios funerarios y los gastos asociados, según las coberturas contratadas, evitando preocupaciones económicas adicionales ante la pérdida de un ser querido. Porque proteger a quienes amas también significa acompañarlos cuando más lo necesitan.'
  where tenant_id = v_tenant and slug = 'exequias';

  -- ===================== EMPRESAS =====================
  update public.insurance_lines set
    short_description = 'Afiliación al Sistema General de Riesgos Laborales para tu equipo.',
    body_mdx = 'Protege a quienes hacen posible el crecimiento de tu empresa. La afiliación al Sistema General de Riesgos Laborales brinda a tus colaboradores acceso a las prestaciones asistenciales y económicas correspondientes ante accidentes de trabajo y enfermedades laborales, conforme a la normativa vigente. Porque cuidar a tu equipo es fortalecer el bienestar, la continuidad y el futuro de tu organización.'
  where tenant_id = v_tenant and slug = 'riesgos-laborales';

  update public.insurance_lines set
    short_description = 'Protección para directores y administradores ante reclamaciones de gestión.',
    body_mdx = 'Respalda a quienes lideran tu empresa y asumen decisiones estratégicas. Una póliza de Directores y Administradores ofrece protección frente a determinadas reclamaciones relacionadas con actos de gestión realizados en el ejercicio de sus funciones, de acuerdo con las condiciones contratadas. Porque liderar implica asumir responsabilidades, y contar con el respaldo adecuado permite tomar decisiones con mayor confianza.'
  where tenant_id = v_tenant and slug = 'd-and-o';

  update public.insurance_lines set
    short_description = 'Protege tus cuentas por cobrar ante incumplimientos de pago.',
    body_mdx = 'Protege las cuentas por cobrar de tu empresa y fortalece la estabilidad de tu negocio. Un seguro de crédito brinda respaldo ante determinados incumplimientos de pago de tus clientes, ayudándote a reducir el impacto de la cartera no recuperada y proteger tu flujo de caja. Porque vender con confianza también significa cuidar los ingresos y la continuidad de tu empresa.'
  where tenant_id = v_tenant and slug = 'credito';

  update public.insurance_lines set
    short_description = 'Respaldo ante eventos que afecten tus cultivos, animales o producción.',
    body_mdx = 'Protege el fruto de tu esfuerzo y la inversión que impulsa tu actividad agropecuaria. Un seguro agropecuario brinda respaldo frente a determinados eventos que pueden afectar tus cultivos, animales o producción, ayudándote a enfrentar los riesgos propios del campo. Porque detrás de cada cosecha hay trabajo, dedicación y un futuro que merece estar protegido.'
  where tenant_id = v_tenant and slug = 'agropecuario';

  update public.insurance_lines set
    short_description = 'Respaldo ante pérdidas o daños de tu mercancía en tránsito.',
    body_mdx = 'Protege tus mercancías y la inversión que representa cada envío para tu empresa. Un seguro de transportes brinda respaldo ante pérdidas o daños que puedan presentarse durante el traslado de tus bienes, de acuerdo con las coberturas contratadas. Porque cada entrega es importante para tu negocio, y proteger lo que transportas es cuidar la continuidad de tus operaciones.'
  where tenant_id = v_tenant and slug = 'transportes';

  update public.insurance_lines set
    short_description = 'Garantías ante el incumplimiento de obligaciones contractuales.',
    body_mdx = 'Respalda los compromisos que hacen avanzar tus proyectos y relaciones comerciales. Un seguro de cumplimiento puede proteger al beneficiario frente a determinados perjuicios derivados del incumplimiento de obligaciones garantizadas en un contrato o disposición aplicable, según las condiciones de la póliza. Porque cumplir genera confianza y contar con garantías adecuadas fortalece cada oportunidad de negocio.'
  where tenant_id = v_tenant and slug = 'cumplimiento-fianzas';

  update public.insurance_lines set
    short_description = 'Respaldo ante reclamaciones por daños a terceros.',
    body_mdx = 'Protege la estabilidad de tu empresa frente a situaciones que puedan afectar a terceros. Un seguro de responsabilidad civil puede brindar respaldo ante reclamaciones por daños personales o materiales atribuibles a actividades cubiertas, conforme a los límites y condiciones contratados. Porque desarrollar tu negocio con responsabilidad también significa estar preparado para lo inesperado.'
  where tenant_id = v_tenant and slug = 'rc-empresas';

  update public.insurance_lines set
    short_description = 'Respaldo ante fallas estructurales de vivienda nueva, por diez años.',
    body_mdx = 'Protege la inversión de quienes construyen y el patrimonio de quienes adquieren vivienda nueva. El Seguro Decenal brinda respaldo frente a perjuicios patrimoniales derivados de ruina o amenaza de ruina de la edificación por fallas estructurales relacionadas con el suelo, el diseño, los materiales o la construcción, durante diez años contados desde la certificación técnica de ocupación, conforme a sus condiciones.

¿Para qué construcciones aplica? La obligación legal de amparo se dirige a proyectos de vivienda nueva destinados a transferirse a terceros que comprendan cinco o más unidades habitacionales, incluidos conjuntos, edificios de apartamentos, urbanizaciones de casas y proyectos mixtos respecto de sus unidades residenciales. La aplicación debe verificarse según la licencia, las reglas de transición y la regulación vigente. No es una obligación general para cualquier obra comercial, industrial o vivienda de uso propio que no se transfiera durante el periodo legal.

Marco normativo: Ley 1796 de 2016 (artículos 8 y 9), artículo 2060 numeral 3 del Código Civil y Decreto 282 de 2019, incorporado al Decreto 1077 de 2015, con sus modificaciones y régimen de transición. El deber legal es constituir un mecanismo de amparo, que puede consistir en póliza de seguro, garantía bancaria o patrimonio propio mediante fiducia en garantía. El umbral de 2.000 m² se relaciona con reglas de supervisión técnica y no es, por sí solo, un requisito universal del seguro decenal.'
  where tenant_id = v_tenant and slug = 'decenal';

  update public.insurance_lines set
    name = 'Cumplimiento de disposiciones legales',
    short_description = 'Garantías exigidas por leyes, decretos y actos administrativos.',
    body_mdx = 'Respalda el cumplimiento de obligaciones exigidas por leyes, decretos, resoluciones o actos administrativos en actividades sujetas a control estatal. Esta póliza protege a la entidad beneficiaria frente al incumplimiento imputable al obligado de la disposición específica señalada en la garantía. Porque cumplir las exigencias legales es fortalecer la confianza y dar continuidad a tus proyectos.

Entre las aplicaciones que pueden requerir garantías se encuentran las obligaciones aduaneras y de comercio exterior ante la DIAN, las cauciones o garantías judiciales cuando la autoridad las exige, las garantías de seriedad de candidaturas de grupos significativos de ciudadanos y las obligaciones asociadas a permisos, autorizaciones, concesiones y otros actos administrativos. Cada garantía se estudia conforme a la norma aplicable, el beneficiario, la cuantía y las condiciones de suscripción.'
  where tenant_id = v_tenant and slug = 'legales-dian';

  -- ===================== COLECTIVOS (mover existentes) =====================
  update public.insurance_lines set
    segment = 'colectivos',
    name = 'Vida colectiva',
    sort_order = 1,
    short_description = 'Protección de vida para los integrantes de tu organización.',
    body_mdx = 'Protege a las personas que hacen parte de tu organización y brinda respaldo económico a sus familias ante situaciones inesperadas. Un seguro colectivo de vida permite ofrecer protección a grupos de empleados, asociados o afiliados, con coberturas que pueden incluir fallecimiento, incapacidad y otros eventos, según el plan contratado. Porque cuidar a tu equipo también es acompañar a quienes más quieren.'
  where tenant_id = v_tenant and slug = 'vida-empresarial';

  update public.insurance_lines set
    segment = 'colectivos',
    name = 'Salud colectiva',
    sort_order = 3,
    short_description = 'Planes de salud para empleados, asociados y sus familias.',
    body_mdx = 'Cuida el bienestar de tu equipo con alternativas de protección en salud para empleados, asociados y sus familias, según los requisitos del programa. Un seguro colectivo de salud facilita el acceso a planes de atención médica y servicios de respaldo que se ajustan a las necesidades del grupo asegurado.'
  where tenant_id = v_tenant and slug = 'salud-colectiva';

  -- ===================== RAMOS NUEVOS (empresas) =====================
  insert into public.insurance_lines
    (tenant_id, slug, segment, name, short_description, body_mdx, sort_order, is_active, highlights)
  values
    (v_tenant, 'cauciones-judiciales', 'empresas', 'Cauciones judiciales',
     'Garantías exigidas por jueces y autoridades judiciales.',
     'Respalda tus obligaciones ante la justicia y protege tus intereses durante un proceso judicial. El Seguro de Cauciones Judiciales permite constituir garantías exigidas por jueces y autoridades judiciales para respaldar el cumplimiento de determinadas obligaciones dentro de un proceso, conforme a la legislación vigente.

Estas pólizas pueden utilizarse en diferentes actuaciones judiciales: procesos civiles (cauciones para solicitar o levantar medidas cautelares como embargos y secuestros), procesos ejecutivos, procesos de familia, procesos contencioso-administrativos y otros procesos judiciales en los que la ley permita constituir la garantía mediante póliza de seguro.

Normatividad principal en Colombia: Ley 1564 de 2012 (Código General del Proceso), especialmente los artículos 590, 599 y 603, y Ley 1437 de 2011 (CPACA), artículo 232. La expedición está sujeta a la naturaleza del proceso, la aceptación de la garantía por parte del despacho judicial y las políticas de suscripción de la aseguradora.',
     19, true, '{}'),
    (v_tenant, 'todo-riesgo-construccion', 'empresas', 'Todo riesgo construcción',
     'Respaldo ante daños materiales durante la ejecución de la obra.',
     'Protege la inversión y el esfuerzo detrás de cada obra. Un seguro todo riesgo construcción puede brindar respaldo ante daños materiales accidentales e imprevistos que afecten los trabajos asegurados durante la ejecución del proyecto, según sus condiciones y exclusiones. Porque construir el futuro también exige proteger cada etapa del camino.',
     20, true, '{}'),
    (v_tenant, 'multirriesgo', 'empresas', 'Multirriesgo empresarial',
     'Protección integral para instalaciones, equipos e inventarios.',
     'Cuida el patrimonio y la operación que has construido con dedicación. Un seguro multirriesgo empresarial reúne alternativas de protección para instalaciones, equipos, inventarios y otros bienes frente a eventos cubiertos, de acuerdo con las necesidades de tu negocio. Porque proteger tu empresa es ayudarla a seguir adelante aun cuando surgen imprevistos.',
     21, true, '{}');

  -- ===================== RAMO NUEVO (colectivos) =====================
  insert into public.insurance_lines
    (tenant_id, slug, segment, name, short_description, body_mdx, sort_order, is_active, highlights)
  values
    (v_tenant, 'colectivo-autos', 'colectivos', 'Autos colectivos',
     'Cobertura para los vehículos de tu empresa o grupo.',
     'Protege los vehículos de tu empresa o los de un grupo de colaboradores o asociados mediante soluciones diseñadas para necesidades compartidas. Un seguro colectivo de autos puede ofrecer coberturas frente a accidentes, daños, hurto y responsabilidad civil, de acuerdo con las condiciones pactadas. Porque cada vehículo representa movilidad, inversión y tranquilidad para quienes lo utilizan.',
     2, true, '{}');

end $$;
