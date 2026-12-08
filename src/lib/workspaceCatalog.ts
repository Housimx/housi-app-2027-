/** Única fuente de navegación secundaria. Una capacidad = un identificador y una ruta. */
export type WorkspaceId='pipeline'|'tasks'|'matching'|'ai'|'marketing'|'documents'|'reports'|'settings'
export type WorkStatus='BETA'|'DEMO'|'CONNECTABLE'|'COMING SOON'
export interface WorkFeature { id:string; title:string; description:string; status:WorkStatus; action:string; steps:string[] }
export interface WorkCategory {id:WorkspaceId;title:string;subtitle:string;focus:string;features:WorkFeature[]}
const f=(id:string,title:string,description:string,status:WorkStatus,action:string,steps:string[]):WorkFeature=>({id,title,description,status,action,steps})
export const WORKSPACES:WorkCategory[]=[
{id:'pipeline',title:'Pipeline y operaciones',subtitle:'De cada oportunidad al cierre y la relación a largo plazo.',focus:'Una operación conectada, no una lista interminable de contactos.',features:[
 f('unified-inbox','HAZYA Unified Inbox','Entradas de WhatsApp, formularios, email y portales cuando estén conectados.','DEMO','Explorar Inbox',['Recibir una conversación autorizada','Reconocer cliente','Crear oportunidad y siguiente acción']),
 f('conversation-memory','Conversation Memory','Historial comercial recuperable únicamente con consentimiento.','COMING SOON','Explorar memoria',['Guardar interacción autorizada','Relacionar cliente','Mostrar contexto al regresar']),
 f('pipeline-board','Pipeline 360','Etapas NEW a POST-SALE con responsable y siguiente acción.','DEMO','Revisar oportunidad',['Lead recibido','Calificar necesidad','Agendar visita','Preparar oferta']),
 f('deal-desk','Deal Desk','Oferta, contraoferta, documentos y cronología del acuerdo.','DEMO','Preparar negociación',['Reunir precio y condiciones','Evaluar escenarios','Solicitar autorización humana']),
 f('deal-council','Deal Council','Perspectivas de analista, ventas, negociación y finanzas.','DEMO','Consultar especialistas',['Market Analyst','Negotiation Specialist','Financial Analyst','Síntesis de decisión']),
 f('offer-center','Ofertas y contraofertas','Registro propuesto de términos y aprobaciones.','COMING SOON','Ver flujo',['Registrar oferta','Revisar riesgos','Aprobar antes de enviar']),
 f('closing-room','Closing Room','Checklist de cierre, pendientes y responsables.','DEMO','Preparar checklist',['Verificar identidad y documentos','Confirmar calendario','Cerrar pendientes']),
 f('success','Client Success','Entrega, agradecimiento, reseñas y referidos.','DEMO','Preparar posventa',['Entregar inmueble','Solicitar opinión','Programar seguimiento','Solicitar referido']),
 f('referrals','Referidos','Registro y seguimiento de nuevas oportunidades por recomendación.','COMING SOON','Explorar flujo',['Registrar origen','Solicitar consentimiento','Crear oportunidad'])
]},
{id:'tasks',title:'Agenda y seguimiento',subtitle:'Prioridades, citas y próximos pasos para no perder oportunidades.',focus:'Lo importante no es añadir tareas, sino dar seguimiento.',features:[
 f('next-best-action','Next Best Action','Recomendaciones según datos y actividad real disponible.','BETA','Revisar prioridades',['Detectar falta de datos','Preparar siguiente paso','Confirmar con el broker']),
 f('followup','Seguimientos','Recordatorios, reactivación y mensajes preparados.','DEMO','Preparar mensaje',['Revisar última interacción','Redactar mensaje','Solicitar autorización']),
 f('calendar','Calendar','Google Calendar y proveedores compatibles.','COMING SOON','Revisar integración',['Autorizar calendario','Proponer horario','Confirmar cita']),
 f('meeting-intelligence','Meeting Intelligence','Brief antes de la visita y acuerdos después.','DEMO','Preparar reunión',['Confirmar cliente y propiedad','Listar objeciones','Registrar acuerdos']),
 f('automation-tasks','Automatización de tareas','Reglas por evento y tiempo con control humano.','COMING SOON','Ver reglas',['Elegir evento','Configurar condición','Aprobar automatización'])
]},
{id:'matching',title:'Matching y colaboración',subtitle:'Cruza necesidades, propiedades y red HOUSI.',focus:'El matching debe explicar por qué recomienda algo.',features:[
 f('matching-core','Buyer–Property Matching','Coincidencias explicables por presupuesto, zona y características.','DEMO','Simular coincidencia',['Comparar requisitos','Explicar compatibilidad','Proponer shortlist']),
 f('intake-forms','Intake Forms','Seller, Buyer, Rental, Investor, Open House y Referral Intake.','DEMO','Ver formularios',['Elegir tipo de formulario','Capturar información autorizada','Crear contacto y siguiente acción']),
 f('buyer-intake','Buyer Intake','Calificación y diagnóstico de compradores.','DEMO','Preparar perfil',['Confirmar presupuesto','Validar zona y plazo','Sugerir discovery call']),
 f('seller-intelligence','Seller Intelligence','Motivo de venta, urgencia, documentación y apertura a exclusiva.','DEMO','Preparar Seller Brief',['Entender motivo','Identificar objeciones','Plan de acercamiento']),
 f('alliance-match','HAZYA × HOUSI Alliance','Colaboración sujeta a autorización y acuerdos claros.','DEMO','Simular alianza',['Seleccionar colega','Revisar condiciones','Solicitar aprobación'])
]},
{id:'ai',title:'HAZYA Intelligence',subtitle:'Inteligencia de mercado, especialistas y decisiones contextuales.',focus:'No obligar al broker a entender agentes para conseguir un resultado.',features:[
 f('market-radar','Market Radar','Búsqueda de oportunidades y señales en fuentes públicas.','DEMO','Explorar investigación',['Definir zona','Identificar fuentes','Revisar señales']),
 f('zone-intelligence','Zone Intelligence','Tendencias, oferta y segmentos por zona.','DEMO','Analizar zona',['Definir geografía','Comparar inventario','Evaluar demanda']),
 f('pricing','Pricing Research','Comparables documentados y análisis comercial orientativo.','DEMO','Preparar opinión',['Reunir comparables','Anotar fechas y superficies','Proponer rango orientativo']),
 f('capture','Capture OS','Diagnóstico, estrategia de captación, presentación y exclusiva.','DEMO','Simular captación',['Seller Intake','Seller Brief','Presentación al propietario','Negociación']),
 f('decision-engine','Decision Engine','ACT, WAIT, QUALIFY, REPRICE o ESCALATE según evidencia.','BETA','Evaluar acción',['Consultar datos autorizados','Identificar riesgos','Proponer decisión']),
 f('department-managers','Department Managers','Property, Marketing, Client y otros coordinadores internos.','DEMO','Ver orquestación',['Clasificar solicitud','Seleccionar especialistas','Sintetizar resultado']),
 f('skills-library','Skills Engine','Acciones reutilizables por distintos agentes y procesos.','COMING SOON','Ver arquitectura',['Definir entradas','Ejecutar skill','Auditar resultado']),
 f('knowledge','HAZYA Knowledge','SOP, plantillas, scripts y documentación reutilizable.','COMING SOON','Explorar memoria',['Autorizar fuentes','Indexar conocimiento','Aplicar contexto']),
 f('autopilot','HAZYA Autopilot','Automático, pedir permiso o nunca automatizar.','DEMO','Revisar controles',['Clasificar acciones','Configurar permiso','Registrar aprobación'])
]},
{id:'marketing',title:'Marketing y distribución',subtitle:'De la propiedad a la demanda y a la visita.',focus:'Una campaña debe producir contactos, no sólo un copy.',features:[
 f('marketing-os','Marketing Studio','Posicionamiento, buyer persona, guiones, copies y fichas.','DEMO','Preparar campaña',['Leer propiedad','Definir comprador ideal','Crear narrativa','Revisar y aprobar']),
 f('campaign-lab','Campaign Lab','Experimentos A/B, hipótesis y aprendizaje con métricas.','DEMO','Diseñar experimento',['Definir hipótesis','Crear variaciones','Medir resultados']),
 f('distribution','Distribution Hub','Portales, redes, sitio propio y exportación supervisada.','COMING SOON','Ver canales',['Seleccionar canal','Verificar integración','Exportar o publicar con aprobación']),
 f('broker-site','HAZYA Site','Micrositio del broker conectado al inventario aprobado.','DEMO','Previsualizar sitio',['Perfil de broker','Propiedades autorizadas','Formulario de contacto']),
 f('personal-video','Video Proposal','Diagnóstico, guion y propuesta en video con herramienta externa.','DEMO','Preparar guion',['Definir caso','Preparar script','Revisar CTA']),
 f('social-content','Creative Studio','Brief visual, reels, carruseles y anuncios inmobiliarios.','DEMO','Preparar contenido',['Buyer persona','Idea creativa','Texto y CTA']),
 f('meta-ads','Ads & Attribution','Presupuestos, leads calificados y conversiones verificables.','COMING SOON','Revisar campañas',['Auditar propiedad','Configurar proveedor','Aprobar gasto'])
]},
{id:'documents',title:'Documentos y expedientes',subtitle:'Información autorizada, revisiones y control de versiones.',focus:'La IA ayuda a revisar, pero no reemplaza al abogado.',features:[
 f('document-vault','Document Vault','Carpetas, versiones, permisos y expedientes.','COMING SOON','Revisar estructura',['Autorizar acceso','Clasificar archivos','Asignar permisos']),
 f('contract-summary','Contract Summary','Resumen de puntos de atención y checklist jurídico.','DEMO','Preparar revisión',['Leer documento autorizado','Detectar puntos a revisar','Escalar a profesional']),
 f('property-pack','Property Intelligence / CMA','Siete perspectivas para valorar, presentar y lanzar una propiedad desde Property 360.','DEMO','Abrir Property 360',['Smart Intake','CMA con comparables aportados','Evaluación de rentabilidad','Estrategia comercial','Owner Report de seis páginas']),
 f('approval-center','Approval Center','Acciones listas para revisar, editar, aprobar o rechazar.','DEMO','Revisar solicitudes',['Revisar contexto','Editar propuesta','Aprobar o rechazar']),
 f('document-intake','Carga de archivos','Fotos, videos, PDF y documentos con consentimiento.','COMING SOON','Ver formatos',['Autorizar documento','Extraer campos','Confirmar datos'])
]},
{id:'reports',title:'Mi negocio y analítica',subtitle:'Qué ocurre, qué preocupa y qué acción conviene.',focus:'Indicadores accionables, sin inventar resultados.',features:[
 f('broker-health','Broker Health','Salud del pipeline, prospectos sin seguimiento y concentración de riesgo.','DEMO','Revisar diagnóstico',['Leer datos reales','Detectar oportunidades','Preparar prioridades']),
 f('property-health','Property Health','Precio, marketing, conversión y documentación, sólo con datos suficientes.','COMING SOON','Ver metodología',['Reunir evidencias','Calcular indicadores','Proponer siguiente acción']),
 f('client-readiness','Client Readiness','Presupuesto, plazo y financiación declarados por el cliente.','COMING SOON','Ver criterios',['Recopilar contexto','Calcular score explicable','Revisar recomendación']),
 f('weekly-review','Weekly Intelligence','Reporte de contactos, visitas, ofertas, cierres y problemas.','DEMO','Previsualizar reporte',['Reunir eventos','Comparar periodos','Priorizar siguiente semana']),
 f('activity-center','Activity Center','Feed cronológico de acciones y cambios autorizados.','DEMO','Ver actividad',['Crear evento','Vincular registro','Consultar historial']),
 f('analytics','Product & Business Analytics','Conversión y resultados del broker y uso del producto.','COMING SOON','Ver métricas',['Instrumentar eventos','Consultar fuente','Mostrar resultados'])
]},
{id:'settings',title:'Cuenta y configuración',subtitle:'Tu Broker OS se adapta a tu operación y tus permisos.',focus:'La información se pide una vez y se usa con autorización.',features:[
 f('broker-profile','AI Broker Profile','Marca, especialidad, zonas, objetivos e identidad visual.','DEMO','Configurar perfil',['Datos básicos','Mercado y servicios','Personalizar tono']),
 f('onboarding','Onboarding progresivo','Broker, mercado, objetivos y primeras acciones.','DEMO','Probar onboarding',['Tipo de broker','Zonas','Prioridad comercial']),
 f('integrations','Integrations Hub','Google Workspace, correo, CRM, WhatsApp y portales.','COMING SOON','Explorar conectores',['Elegir proveedor','Autorizar','Validar estado']),
 f('import-center','Import Center','Importar CSV/Excel/JSON; distinguir importación de sync.','COMING SOON','Revisar formatos',['Mapear campos','Validar registros','Confirmar importación']),
 f('team','Team Mode','Roles, responsables, colaboración, permisos y auditoría.','DEMO','Ver roles',['Definir equipo','Asignar acceso','Auditar cambios']),
 f('privacy','Seguridad y privacidad','Consentimiento, exportación, eliminación y permisos.','COMING SOON','Ver política',['Verificar titular','Revisar permisos','Registrar decisión']),
 f('plans','Planes y membresía','Community, Pro, Implementation y beneficios HOUSI diferenciados.','DEMO','Explorar planes',['Identificar necesidades','Ver derechos de uso','Confirmar condiciones'])
]}
]
export const CAPABILITY_IDS=WORKSPACES.flatMap(w=>w.features.map(x=>x.id))
export function findWorkspace(id:WorkspaceId){return WORKSPACES.find(x=>x.id===id)}
