# Sprint 0 · evidencia y pendientes

Rama: `codex/hazya-engineering-foundation-2026-12-19`. Destino: revisión por PR, sin despliegue de producción.

## Inventario observado en código

| Área de navegación | Estado comprobado en código |
| --- | --- |
| HAZYA Command | Motor local de reglas; contadores desde tablas autenticadas. Acciones avanzadas simuladas. |
| Propiedades | Alta/listado real en `properties`; Smart Intake extrae texto local; detalles y comparables en tablas con RLS, sujetos a migración instalada. Siete perspectivas y puntuación: DEMO. |
| Clientes | Alta/listado y perfil básico real en `contacts`; calificación y conversaciones pendientes. |
| Oportunidades | DEMO, sin transacciones. |
| Agenda y tareas | Tareas reales en `followup_tasks`; este PR prepara la asociación a propiedad, fecha y borrador persistente no enviado con migración 0004. Agenda de visitas pendiente. |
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
- Seguimiento permite elegir cliente y propiedad propios, fijar fecha, guardar el borrador sin enviarlo y reabrirlo para edición. `0004_followup_context.sql` agrega una FK compuesta para que la propiedad sea del mismo usuario. Las tareas previas conservan sus datos con las columnas nuevas opcionales. La migración se aplicó en HAZYA el 20/12/2026; falta la prueba autenticada del flujo.
- `tests/authenticated-e2e.mjs` comprueba identidades A/B, anon, persistencia de expediente, FK cruzadas, navegador desktop 1366×860 y móvil 390×844, capturas locales y limpieza de datos sintéticos cuando hay acceso seguro a staging.

## Matriz de ejecución local

| Control | Resultado |
| --- | --- |
| `npm run build` | PASA; Vite advierte bundle >500 kB. |
| `npm test` | PASA, 60 pruebas de lógica y aserciones de código; no prueba RLS remoto. |
| `npx --yes deno@2.9.9 check supabase/functions/hazya-property-intelligence/index.ts` | PASA; Deno 2.9.9 ejecutado sin cambiar dependencias del proyecto. |
| `CHROMIUM_PATH=/tmp/chromium npm run test:ui` | PASA de nuevo: escritorio 1366×860 y móvil 390×844, Smart Intake, doce pestañas Club, búsqueda y simulación sin excepciones. Chromium temporal fuera del repo. Las capturas **sin autenticación** no prueban el nuevo seguimiento real. |
| `npm run test:auth` | BLOQUEADO: Auth tiene una cuenta confirmada, pero ninguna de las dos identidades QA sintéticas previstas. Faltan dos sesiones de prueba y sus credenciales por canal seguro. |
| RLS y migraciones remotas | `hazya_followup_property_and_draft` y `hazya_client_search_owner_scoped` aplicadas en HAZYA `vkjsvsyuzcxvxuzfvffv` el 20/12/2026. Se verificaron columnas, FK, RLS y políticas; asesores de seguridad sin hallazgos. No sustituye la prueba entre dos sesiones. |
| Staging protegido | CONFIRMADO mediante configuración de Netlify: `hazya-broker-os-staging-2027` exige SSO de equipo. El despliegue publicado no contiene necesariamente este PR. Ningún sitio fue modificado. |
| CI en PR | PASA: `HAZYA Command checks` [run 50579470799](https://github.com/Housimx/housi-app-2027-/actions/runs/50579470799) y `HAZYA UI smoke` [run 50579470759](https://github.com/Housimx/housi-app-2027-/actions/runs/50579470759); este último conserva capturas locales de la demo como artifact de 7 días. |
| Registro público deshabilitado | **FALLA:** `Allow new users to sign up` sigue activado en HAZYA Auth. El intento anterior de desactivarlo fue rechazado por revisión automática. No se cambió esa configuración. La única cuenta confirmada observada después de las migraciones no pertenece a las dos identidades QA previstas; no se utilizó para pruebas. |

## Repetir QA autenticada

1. Crear/proporcionar dos cuentas sintéticas autorizadas por un canal seguro, sin enviarlas al repositorio ni a un PR. El proyecto HAZYA usa su rama principal de Supabase. Revisar el registro público como gate independiente antes de abrir la beta; no afecta el registro Founder 50.
2. Exportar temporalmente `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (públicas) y `HAZYA_TEST_A_EMAIL`, `HAZYA_TEST_A_PASSWORD`, `HAZYA_TEST_B_EMAIL`, `HAZYA_TEST_B_PASSWORD` desde el gestor seguro del entorno. Ejecutar `npm run test:auth` con un Chromium funcional. El script usa sólo claves públicas y sesiones de cada asesor; borra las filas sintéticas al terminar.
3. Ejecutar `npm run test:ui`, revisar capturas en `screenshots/` (ignoradas por Git), consola y red. Verificar también logout/reapertura, formularios inválidos y acceso anónimo en el staging protegido. Registrar URL exacta y revisión de signup antes de abrir la beta.

**Orden de revisión:** con 0004 y 0005 ya aplicadas en HAZYA, ejecutar `npm run test:auth` con dos cuentas sintéticas y comprobar el flujo UI antes de desplegar la aplicación. La landing Founder 50 es otro sitio y permanece intacta.

**Rollback:** revertir el código si no se despliega. Con 0004 y 0005 aplicadas, conservar columnas y tabla opcionales al volver a la versión previa para no perder datos; retirarlas sólo mediante migración revisada tras exportación. No se modificó `main`, Netlify staging ni la preventa.
