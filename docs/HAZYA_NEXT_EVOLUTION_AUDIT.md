# HAZYA Broker OS — Next Evolution · Auditoría incremental

**Auditoría realizada:** 8 de diciembre de 2026.  
**Rama de desarrollo:** `feature/hazya-command-foundation-2026-12-07` (PR de revisión, sin fusionar).  
**Principio rector:** HAZYA es un sistema operativo inmobiliario AI-first, no otro CRM, ni una plataforma de prompts, ni el proyecto experimental separado de «edificio de agentes». HOUSI es la capa de comunidad y respaldo profesional, con identidad propia.

## EXISTING — Qué existe
- React 19 + TypeScript + Vite y CSS responsivo.
- Autenticación por email mediante Supabase cuando está configurado.
- Registro y consulta de propiedades con `title`, `city`, `price_mxn`, `owner_id`.
- Registro y consulta de contactos con `full_name`, `phone`, `email`, `owner_id`.
- RLS prevista en migración existente (secuencias de CI estáticas; conexión real no validada en esta auditoría).
- HAZYA Command con entrada libre y clasificación local por reglas en V4. No tiene modelos de IA, RAG ni ejecución real de skills.
- Navegación progresiva en cinco áreas; Club HOUSI presente como área.
- Una demo Premium V3 HTML separada, con datos ficticios, no conectada a los registros reales.

## REUSABLE — Qué se conserva
- La sesión actual, `login`, `refresh`, `addProperty`, `addContact` y las consultas existentes.
- La tabla `properties` y la tabla `contacts` (sin migraciones ni cambios estructurales en esta iteración).
- HAZYA Command previo; se extiende sin replicar un nuevo orquestador.
- Componentes y estilos originales, con nuevas funciones aisladas y etiquetadas.
- Las cinco áreas de primer nivel en móvil.

## DUPLICATED — Cómo se evita duplicar
- HAZYA Command y Asistente IA: se respeta **Command como entrada principal**, Intelligence como capacidad futura especializada.
- `HOUSI Hoy`, `Mi Negocio` y `Daily Command`: convergen en prioridades del inicio, no tres dashboards distintos.
- `Property Intake` y `Smart Intake`: un solo borrador que alimenta el formulario existente.
- `Property 360` y ficha comercial: el expediente es fuente de datos, la ficha un futuro entregable.
- Demo comercial HTML no es backend operativo y no se copia dentro de `src/App.tsx`.

## MISSING — Qué no se ha construido
- Perfil persistente del broker y onboarding progresivo.
- Esquema de Property 360 y Client 360 completo, con relaciones, archivos, consentimiento y permisos.
- AI Orchestrator real, managers, skills ejecutables y Knowledge independiente del CRM.
- Pipeline, Inbox, Conversation Memory, calendar, Deal Desk, Approval Center, Team Mode.
- Conectores de WhatsApp, portales, anuncios, Google Workspace y sincronización.
- Health scores comerciales basados en evidencia de desempeño; analítica de conversión y pagos.
- Autopilot controlado, auditoría de acciones, quotas IA, escalamiento y postventa.

## BROKEN / RISKS — Problemas detectados
- El `BETA` del módulo podía parecer soporte para funciones planeadas; se explicitó el alcance de cada subfunción.
- Sin sesión, el módulo Clientes mostraba un placeholder genérico; ahora explica el requisito de inicio de sesión.
- La aplicación **no registra interacciones, visitas ni ofertas**: no hay evidencia para calcular intención/urgencia, «sin seguimiento desde hace 48 horas» o Property Health comercial. No se deben fabricar métricas.
- Smart Intake en texto puede extraer recámaras/baños/metros como borrador, pero la base actual **no puede persistirlos**. La UI lo explica antes de guardar.
- El análisis de contratos, precios de mercado, gastos de anuncios y campañas aún no consulta fuentes verificadas.
- No se han verificado las credenciales, permisos reales ni despliegue en un entorno de staging de Supabase.

## NEW — Qué se implementa en esta iteración
1. **Smart Intake BETA por texto:** identifica tipo, ciudad, precio MXN, recámaras, baños y superficie; muestra información faltante y restricciones; permite pasar solamente campos compatibles al formulario existente **con confirmación humana**.
2. **Property 360 BETA básica:** visualiza datos reales guardados y cobertura de *tres campos básicos*, más siguiente acción. No muestra un Property Health Score ficticio.
3. **Client 360 BETA básica:** muestra nombre, medios de contacto y faltantes; no inventa historial ni Financial Readiness.
4. **Daily Command contextual:** tres prioridades basadas en registros existentes, sin atribuir interacciones inexistentes.
5. **Decision Engine inicial:** ante una propuesta de gasto Meta Ads sin contexto suficiente recomienda `WAIT`, pide validar comparables, fotos y documentos y marca aprobación humana.
6. **Pruebas automatizadas:** extracción de texto, casos sin precio, detección de USD, cobertura de datos, recomendaciones y control de campañas.

## Decisión de producto
HAZYA debe responder siempre:
- **¿Qué está pasando?** Lectura de datos autorizados.
- **¿Qué necesita mi atención?** Señales verificables y pendientes de información.
- **¿Qué hago ahora?** Una acción recomendada, editable y autorizable.

La interacción empieza en Command, no en una lista de agentes o prompts. Los managers y skills son componentes internos; el usuario no necesita conocerlos.

## Siguiente secuencia de implementación
**P1-A — Datos y seguridad:** diseñar y auditar tablas broker_profile, property_details, client_requirements, interactions, task, opportunity; roles, RLS y política de acceso; pruebas aislamiento entre usuarios. Migraciones aún no aplicadas.

**P1-B — Smart Intake multimedia:** arquitectura de carga de archivos autorizados, extracción segura por servidor, revisión y persistencia de atributos; estados loading/error/approval. No afirmar que el audio/foto/PDF se procesa hasta que funcione.

**P1-C — Pipeline + Next Best Action:** eventos reales de seguimiento, visitas, propuestas y estados, priorización explicable y creación de tareas.

**P2 — Inteligencia conectada:** Inbox, conversaciones autorizadas, scores con fuentes y límites, Marketing OS con métricas.

**P3/P4 — Ecosistema:** import/sync, micrositios, Team, Deal Desk, Autopilot, HOUSI Club, Calendar, Client Success.

### Calidad y cumplimiento
- Publicar estados `AVAILABLE`, `BETA`, `CONNECTABLE`, `DEMO`, `COMING SOON` según evidencia.
- No envíos automáticos, contratos, campañas, precios, pagos ni datos sensibles sin revisión y autorización.
- Mantener llaves privadas fuera del cliente y RLS para datos de cada usuario.
- En opinion de valor, aclarar que no sustituye avalúo certificado.
- Conservar regresión de auth/CRUD y comprobar en staging antes de fusionar a main.
