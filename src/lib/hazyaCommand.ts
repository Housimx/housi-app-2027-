export type CommandRoute =
  | 'home' | 'properties' | 'contacts' | 'pipeline' | 'tasks' | 'matching'
  | 'ai' | 'marketing' | 'documents' | 'reports' | 'academy'
  | 'community' | 'settings'

export type CapabilityStatus = 'AVAILABLE' | 'BETA' | 'CONNECTABLE' | 'DEMO' | 'COMING SOON'
export type Intent =
  | 'property' | 'capture' | 'buyer' | 'pricing' | 'followup'
  | 'negotiation' | 'marketing' | 'contracts' | 'today' | 'general'

export interface CommandResolution {
  intent: Intent
  headline: string
  explanation: string
  nextBestAction: string
  questions: string[]
  route: CommandRoute
  actionLabel: string
  capability: CapabilityStatus
  approvalRequired: boolean
  specialists: string[]
  decision?: 'WAIT' | 'REQUEST INFORMATION' | 'QUALIFY' | 'REVIEW'
  decisionReason?: string
}

const normalize = (value: string) =>
  value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()

const actions: Record<Intent, Omit<CommandResolution, 'intent' | 'approvalRequired'>> = {
  property: {
    headline: 'Preparar expediente de propiedad',
    explanation: 'Reúne datos verificables antes de generar ficha, campaña o análisis comercial.',
    nextBestAction: 'Registrar título, ubicación, precio y autorización de comercialización.',
    questions: ['¿Dónde está la propiedad?', '¿Es venta o renta?', '¿Qué documentos y fotografías están autorizados?'],
    route: 'properties', actionLabel: 'Abrir propiedades', capability: 'BETA',
    specialists: ['Property Analyst', 'Marketing Strategist']
  },
  capture: {
    headline: 'Diseñar estrategia de captación',
    explanation: 'Organiza al propietario, su motivación y los pasos hacia la visita y la propuesta.',
    nextBestAction: 'Preparar Seller Brief antes de contactar al propietario.',
    questions: ['¿La propiedad es tuya o de un tercero?', '¿Qué motivación y urgencia declaró el propietario?', '¿Tienes autorización para contactar?'],
    route: 'contacts', actionLabel: 'Abrir clientes', capability: 'BETA',
    specialists: ['Seller Intelligence', 'Sales Strategist']
  },
  buyer: {
    headline: 'Calificar comprador y encontrar coincidencias',
    explanation: 'Primero confirma las necesidades; el matching automático aún no está conectado.',
    nextBestAction: 'Registrar presupuesto, zona, plazo y forma de pago declarada.',
    questions: ['¿Qué zona y tipo de inmueble busca?', '¿Cuál es el presupuesto confirmado?', '¿Cuál es su plazo de decisión?'],
    route: 'contacts', actionLabel: 'Abrir clientes', capability: 'BETA',
    specialists: ['Client Intelligence', 'Property Analyst']
  },
  pricing: {
    headline: 'Preparar investigación comercial de precio',
    explanation: 'Un análisis serio exige comparables verificables; no se inventarán valores.',
    nextBestAction: 'Reunir propiedades comparables, fecha, superficie y estado físico.',
    questions: ['¿Ubicación y m²?', '¿Precio esperado y plazo de venta?', '¿Qué comparables documentados tienes?'],
    route: 'properties', actionLabel: 'Abrir propiedades', capability: 'BETA',
    specialists: ['Market Analyst', 'Pricing Research']
  },
  followup: {
    headline: 'Recuperar seguimiento del prospecto',
    explanation: 'Prepara un mensaje contextual. No se enviará ningún WhatsApp sin aprobación.',
    nextBestAction: 'Revisar la última interacción y fijar fecha de contacto.',
    questions: ['¿Cuál fue el último mensaje?', '¿Qué le interesó al cliente?', '¿Cuándo fue el último contacto?'],
    route: 'contacts', actionLabel: 'Abrir clientes', capability: 'BETA',
    specialists: ['Client Intelligence', 'Follow-Up Specialist']
  },
  negotiation: {
    headline: 'Preparar mesa de negociación',
    explanation: 'Evalúa una oferta, objeciones y escenarios; el cierre requiere decisión humana.',
    nextBestAction: 'Documentar precio pedido, oferta, condiciones y fechas antes de responder.',
    questions: ['¿Precio solicitado y oferta recibida?', '¿Qué condiciones incluyen?', '¿Quién debe aprobar el acuerdo?'],
    route: 'pipeline', actionLabel: 'Explorar Deal Desk', capability: 'COMING SOON',
    specialists: ['Market Analyst', 'Negotiation Specialist', 'Financial Analyst']
  },
  marketing: {
    headline: 'Planear una campaña inmobiliaria',
    explanation: 'Del inmueble al público objetivo, mensaje, creatividad y medición.',
    nextBestAction: 'Definir propiedad, comprador ideal y objetivo de conversión.',
    questions: ['¿Qué propiedad o servicio promocionas?', '¿A qué perfil quieres llegar?', '¿Buscas leads, visitas o cierres?'],
    route: 'marketing', actionLabel: 'Explorar Marketing Studio', capability: 'COMING SOON',
    specialists: ['Marketing Strategist', 'Content Specialist']
  },
  contracts: {
    headline: 'Preparar revisión documental',
    explanation: 'Señalar puntos a revisar no equivale a dictamen legal. No hay análisis documental conectado.',
    nextBestAction: 'Confirmar partes, objeto, vigencia, obligaciones y anexos con un profesional.',
    questions: ['¿Qué tipo de contrato es?', '¿En qué entidad federativa se usará?', '¿Tienes autorización para procesarlo?'],
    route: 'documents', actionLabel: 'Explorar documentos', capability: 'COMING SOON',
    specialists: ['Document Specialist', 'Legal Operations']
  },
  today: {
    headline: 'Definir tus prioridades de hoy',
    explanation: 'Revisa clientes y propiedades disponibles. El calendario y las tareas todavía no están conectados.',
    nextBestAction: 'Elegir un cliente sin seguimiento, una propiedad pendiente y una acción comercial.',
    questions: ['¿Qué negociación tiene fecha límite?', '¿A quién debes dar seguimiento?', '¿Qué propiedad necesita actualización?'],
    route: 'tasks', actionLabel: 'Explorar agenda', capability: 'COMING SOON',
    specialists: ['Operations Specialist', 'Client Intelligence']
  },
  general: {
    headline: 'Transformar tu solicitud en un plan',
    explanation: 'HAZYA propone un flujo inicial; los agentes y automatizaciones siguen en desarrollo.',
    nextBestAction: 'Explicar el objetivo, la operación y qué información tienes.',
    questions: ['¿Qué resultado quieres conseguir?', '¿Qué información tienes disponible?', '¿Qué acción quieres realizar primero?'],
    route: 'ai', actionLabel: 'Explorar HAZYA Intelligence', capability: 'COMING SOON',
    specialists: ['HAZYA Command']
  }
}

/** Intérprete determinista, local y sin llamadas externas. No es una IA conectada. */
export function resolveCommand(rawInput: string): CommandResolution {
  const value = normalize(rawInput.slice(0, 1200))
  const matches = (pattern: RegExp) => pattern.test(value)
  let intent: Intent = 'general'
  if (matches(/contrato|clausula|documento|juridic|legal/)) intent = 'contracts'
  else if (matches(/negociacion|negociar|negociando|contraoferta|oferta|cerrar operacion|cierre/)) intent = 'negotiation'
  else if (matches(/valuar|avaluo|comparables|valor comercial|precio de|analizar el precio|opinion de valor|no se vende|sin visitas|no recibe visitas/)) intent = 'pricing'
  else if (matches(/captar|captacion|exclusiva|propietario|vendedor|conseguir propiedades/)) intent = 'capture'
  else if (matches(/comprador|cliente busca|busca departamento|buscar casa|necesita inmueble|inversionista/)) intent = 'buyer'
  else if (matches(/seguimiento|reactivar|sin responder|no responde|dejo de responder|mensaje|contactar cliente|lead/)) intent = 'followup'
  else if (matches(/campana|marketing|anuncio|copy|publicacion|redes|reel|contenido|meta ads|publicidad|lanzar (?:esta |una )?propiedad/)) intent = 'marketing'
  else if (matches(/propiedad|inmueble|ficha|departamento|casa nueva/)) intent = 'property'
  else if (matches(/hoy|pendientes|agenda|visita manana|tareas|prioridades|esta semana|que necesita mi atencion/)) intent = 'today'
  const base = actions[intent]
  const propertyCapture = intent === 'capture' && matches(/esta propiedad|esta casa|este departamento|la propiedad|mi propiedad/)
  const paidCampaign = intent === 'marketing' && matches(/meta ads|presupuesto|publicidad pagada|meter\s*\$?|invertir|pagar|gastar/)
  const approvalRequired = matches(/enviar|publicar|aceptar|firmar|eliminar|pagar|modificar precio|cambiar precio|masiv|lanzar campana|lanzar una campana/) || paidCampaign
  return {
    ...base, intent, approvalRequired,
    route: propertyCapture ? 'properties' : base.route,
    actionLabel: propertyCapture ? 'Abrir Property Intelligence' : base.actionLabel,
    decision: paidCampaign ? 'WAIT' : intent === 'buyer' ? 'QUALIFY' : intent === 'pricing' ? 'REQUEST INFORMATION' : 'REVIEW',
    decisionReason: paidCampaign
      ? 'Sin datos verificados de precio, fotografías, documentación y conversión no conviene autorizar gasto publicitario.'
      : 'Recomendación preliminar. Aún no se consultan datos históricos ni fuentes externas.',
    nextBestAction: paidCampaign
      ? 'Antes de invertir: contrastar precio con comparables, revisar ficha, fotografías, permisos y objetivo de conversión.'
      : approvalRequired
      ? 'Preparar un borrador y solicitar aprobación humana antes de cualquier acción externa.'
      : base.nextBestAction
  }
}
