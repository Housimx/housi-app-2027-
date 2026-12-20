# Sprint 0 · evidencia y pendientes

Rama: `codex/hazya-engineering-foundation-2026-12-19`. Destino: revisión por PR, sin despliegue de producción.

## Inventario observado en código

| Área de navegación | Estado comprobado en código |
| --- | --- |
| HAZYA Command | Motor local de reglas; contadores desde tablas autenticadas. Acciones avanzadas simuladas. |
| Propiedades | Alta/listado real en `properties`; Smart Intake extrae texto local; detalles y comparables en tablas con RLS, sujetos a migración instalada. Siete perspectivas y puntuación: DEMO. |
| Clientes | Alta/listado y perfil básico real en `contacts`; calificación y conversaciones pendientes. |
| Oportunidades | DEMO, sin transacciones. |
| Agenda y tareas | Tareas reales en `followup_tasks` si migración aplicada; borrador editable local, sin persistencia ni envío. Agenda de visitas pendiente. |
| Matching IA | DEMO. |
| HAZYA Intelligence | DEMO; conexión externa requiere autorización/configuración. |
| Marketing Studio | DEMO. |
| Documentos | DEMO; no hay carga de archivos. |
| Reportes | DEMO. |
| HOUSI Academy | DEMO, pestaña de Club. |
| Club HOUSI | Doce pestañas de recorrido local: Mi Club, Comunidad, Directorio, Alianzas, Grupos, Mensajes, Academy, Eventos, Beneficios, Marketplace, HOUSI News y Mi membresía. Publicaciones, conexiones, chat y registros en memoria son DEMO. |
| Configuración | DEMO. |

La consulta del inventario EasyBroker y el análisis externo no se verificaron con proveedor ni se ejecutaron; se mantienen sujetos a cuotas, allowlists y consentimiento. El precio de un comparable aportado representa una **oferta declarada**, no una venta cerrada ni un avalúo. Una dirección escrita en el análisis no se guarda en `property_details`.

## Cambios de Sprint 0

- Se limpian los registros, formularios y análisis cuando cambia la identidad. Las respuestas de consultas anteriores se descartan si la cuenta ya cambió; las consultas se filtran además por propietario.
- Inicio de sesión con bloqueo durante envío, errores de conexión y contraseña borrada. Sin control de alta pública en la aplicación.
- Alta con controles de datos, progreso y reintento de lectura; Property 360 exige inmueble propio y valida límites antes de guardar. El análisis reinicia detalles/comparables al abrir otro inmueble, y muestra qué campos se almacenan.
- Seguimiento permite elegir un cliente y una propiedad del inventario propio para redactar un mensaje revisable. La propiedad figura en el título de la tarea, no hay FK para ella; el borrador no se guarda ni se envía. Estado de carga/error y reintento de tareas.
- `tests/authenticated-e2e.mjs` comprueba identidades A/B, anon, persistencia de expediente, FK cruzadas, navegador desktop 1366×860 y móvil 390×844, capturas locales y limpieza de datos sintéticos cuando hay acceso seguro a staging.

## Matriz de ejecución local

| Control | Resultado |
| --- | --- |
| `npm run build` | PASA; Vite advierte bundle >500 kB. |
| `npm test` | PASA, 59 pruebas de lógica y aserciones de código; no prueba RLS remoto. |
| `npx --yes deno@2.9.9 check supabase/functions/hazya-property-intelligence/index.ts` | PASA; Deno 2.9.9 ejecutado sin cambiar dependencias del proyecto. |
| `CHROMIUM_PATH=/tmp/chromium npm run test:ui` | PASA: escritorio 1366×860 y móvil 390×844, Smart Intake, las doce pestañas Club, búsqueda y simulación sin excepciones del navegador. Chromium se obtuvo de `@sparticuz/chromium` en una instalación temporal externa al repo. Se generaron capturas **sin autenticación** en `screenshots/`; no prueban el flujo real. |
| `npm run test:auth` | BLOQUEADO hasta contar con dos cuentas sintéticas autorizadas y clave pública/URL del proyecto HAZYA, disponibles por canal seguro; no se entregaron aquí. |
| RLS y migraciones remotas | PASA inspección de esquema en el proyecto HAZYA `vkjsvsyuzcxvxuzfvffv`: cinco tablas con RLS, políticas por `auth.uid()` y migraciones hasta `hazya_owner_scoped_followup_tasks`. No sustituye una prueba con sesiones reales. |
| Staging protegido | CONFIRMADO mediante configuración de Netlify: `hazya-broker-os-staging-2027` exige SSO de equipo. El despliegue publicado no contiene necesariamente este PR. Ningún sitio fue modificado. |
| CI en PR | Se agregaron disparadores `pull_request` para la rama base Codex; resultado remoto pendiente. |
| Registro público deshabilitado | NO VERIFICADO en Auth; no hay usuarios existentes en el proyecto. |

## Repetir QA autenticada

1. En el proyecto dedicado HAZYA, confirmar políticas/migraciones de `properties`, `contacts`, `property_details`, `property_comparables` y `followup_tasks` y mantener deshabilitado el registro público. Crear/proporcionar dos cuentas sintéticas autorizadas por un canal seguro, sin enviarlas al repositorio ni a un PR.
2. Exportar temporalmente `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (públicas) y `HAZYA_TEST_A_EMAIL`, `HAZYA_TEST_A_PASSWORD`, `HAZYA_TEST_B_EMAIL`, `HAZYA_TEST_B_PASSWORD` desde el gestor seguro del entorno. Ejecutar `npm run test:auth` con un Chromium funcional. El script usa sólo claves públicas y sesiones de cada asesor; borra las filas sintéticas al terminar.
3. Ejecutar `npm run test:ui`, revisar capturas en `screenshots/` (ignoradas por Git), consola y red. Verificar también logout/reapertura, formularios inválidos y acceso anónimo en el staging protegido. Registrar URL exacta y revisión de signup antes de abrir la beta.

**Rollback:** revertir el commit del PR en la rama de desarrollo. Este cambio no agrega migraciones ni toca `main`, Supabase, el staging remoto ni la landing Founder 50.
