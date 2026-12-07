# HAZYA Broker OS — Evolución modular

Estado: especificación de arquitectura e implementación parcial. Documento técnico público sin información personal, estrategias confidenciales ni secretos.

## Principio
No es otro CRM. HAZYA interpreta necesidades del broker y propone acciones. El broker decide y autoriza las acciones sensibles. **HOUSI** aporta comunidad, capacitación y colaboración profesional.

## Auditoría inicial del repositorio (diciembre 2026)
- Existente: React 19 + TypeScript + Vite, autenticación Supabase cuando está configurada, registro y lectura de propiedades y contactos, CSS responsivo y navegación.
- No existente aún en la aplicación conectada: IA servidor, workflows, scoring, matching real, pipeline, chat, acuerdos electrónicos, automatizaciones, marketplace y sincronización de calendario.
- Existe una demo comercial HTML separada. Sus datos simulados y acciones no deben confundirse con funcionalidades conectadas.
- Se preservan las consultas y escritura actuales a las tablas `properties` y `contacts`, y el login existente.

## Qué se implementó en la rama HAZYA Command
- HAZYA Command con seis acciones frecuentes y entrada libre.
- Motor local determinista para clasificar casos, mostrar información faltante, especialistas conceptuales, siguiente mejor acción y destino.
- Navegación progresiva de cinco áreas, manteniendo accesibles todos los módulos anteriores.
- Barra móvil para Inicio, Operar, HAZYA IA, Club y Más.
- Estado visible `BETA` o `COMING SOON` por módulo.
- Reglas de autorización: el motor **no** publica, envía mensajes, acepta negociaciones, realiza pagos ni modifica contratos. Sólo presenta un aviso y sugerencia de preparación.

## Estado de capacidades
| Capacidad | Estado actual |
|---|---|
| Supabase Auth cuando está configurado | BETA (código conectado, entorno no verificado aquí) |
| CRUD propiedades y contactos | BETA (dependiente de Supabase/RLS) |
| Interpretación de solicitudes por reglas locales | BETA |
| IA con proveedor de modelos y orquestador real | COMING SOON |
| Matching, scoring y pipeline | COMING SOON |
| Marketing Studio y Campaign Lab | COMING SOON |
| Deal Desk, Approval Center | COMING SOON |
| HOUSI Club integrado y marketplace | COMING SOON |
| WhatsApp, Google Calendar y otras integraciones | CONNECTABLE cuando el backend y las autorizaciones estén implementados |

## Ocho dominios, sin crear módulos duplicados
1. **Intelligence:** investigación pública, zonas, comparables documentados.
2. **Capture:** Seller Intake y Seller Brief.
3. **Property:** un expediente central por inmueble.
4. **Client:** un perfil por contacto y consentimiento.
5. **Marketing:** campaña y experimentos vinculados a propiedad.
6. **Pipeline:** oportunidades, seguimiento y memoria operativa.
7. **Deal Desk:** ofertas, documentos, decisiones humanas.
8. **Success:** postventa, reputación y referidos.

El usuario comienza con «¿Qué necesitas resolver hoy?» y sólo ve los módulos cuando son pertinentes.

## Contratos de arquitectura propuestos
- `core`: clasificación, permisos, orquestación, trazabilidad.
- `skills`: acciones declaradas con requisitos de entrada, salida y riesgos.
- `connectors`: integraciones con credenciales **solamente de servidor**.
- `data`: broker profile, relaciones, historial, knowledge con consentimiento y controles RLS.
- `automations`: eventos, reintentos, límites, aprobación previa.
- `ui`: estados AVAILABLE, BETA, CONNECTABLE y COMING SOON.

### Límites de seguridad
- No escribir datos reales de clientes en demos abiertas o repositorios públicos.
- Se requiere autenticación y autorización por fila para datos conectados.
- No ejecutar acciones irreversibles ni compartir datos con terceros sin confirmación.
- Opiniones de valor son orientativas; revisión contractual no sustituye abogado.
- No dar señales de mercado o scoring como si provinieran de fuentes verificadas sin trazabilidad.

## Fases recomendadas
- **Fase 1**: HAZYA Command real conectado a la sesión, estado de módulos, cliente y propiedad, next best action con datos autorizados.
- **Fase 2**: pipeline y seguimiento, matching explicable, intake progresivo, ficha y contenido de marketing.
- **Fase 3**: orquestación de skills en servidor, knowledge y documentos, aprobaciones y auditoría.
- **Fase 4**: colaboración HOUSI, Academy, marketplace, calendario, automatizaciones, analytics.

El orden es intencional: primero un flujo comercial verificable, luego escalar.
