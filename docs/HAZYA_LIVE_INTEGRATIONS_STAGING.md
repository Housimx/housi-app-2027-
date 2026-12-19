# HAZYA Property Intelligence — Supabase staging independiente (creado)

**Estado:** proyecto Supabase HAZYA creado, seis tablas RLS instaladas y Edge Function desplegada con JWT obligatorio. **IA real aún bloqueada hasta configurar credenciales y usuarios de prueba.** Última revisión: 9 de diciembre de 2026.

## Property 360 persistente (base de pruebas)

- `src/lib/propertyRepository.ts` guarda/recupera detalles de una **propiedad ya registrada**, con sesión verificada y políticas RLS.
- Al abrir una propiedad desde inventario, la vista Property Intelligence recuperará superficie, recámaras, baños, renta estimada, fotos declaradas, permisos y comparables, siempre que el esquema dedicado esté aplicado.
- El botón **Guardar expediente** queda deshabilitado si no existe `propertyId`, si se trata del caso ficticio o mientras se está cargando.
- Las propiedades nuevas siguen creándose con el formulario existente. **No** se crea otro CRUD.
- `property_comparables` registra la fuente **declarada**, el valor de oferta y la fecha de captura. Es historial de referencia, no ventas cerradas ni fuentes validadas.
- El campo de origen guardado desde frontend es siempre `user_provided`; un usuario no puede validar un proveedor escribiendo simplemente su nombre.
- Si falta el esquema en staging, la interfaz mostrará un error controlado. No se intentó guardar en HOUSI Creative Brain.
- **Pendiente:** prueba real con dos usuarios y permisos RLS, antes de invitar asesores.

## Dónde está el código
- `src/components/PropertyIntelligenceDemo.tsx`: flujo visual que distingue simulación, oferta documentada e interpretación mediante IA.
- `src/lib/remoteIntelligence.ts`: invocación del backend autenticado a través de `supabase.functions.invoke`.
- `supabase/functions/hazya-property-intelligence/index.ts`: función independiente que valida usuario, reduce datos, consulta un proveedor de IA y/o inventario EasyBroker.
- `tests/connected-property-intelligence.test.mjs`: revisiones de seguridad y acceso.


## Actualización de seguridad · 9 dic 2026

- **Cuotas antes de proveedor:** 4 ejecuciones de IA y 12 consultas EasyBroker por usuario por día UTC. La función reserva cada uso mediante un INSERT en `public.hazya_api_usage` con clave compuesta única. Dos solicitudes concurrentes no comparten el mismo cupo.
- **Falla segura:** si la tabla de uso no existe o hay error de permisos, HAZYA rechaza la operación. El coste externo no se genera.
- **Acceso a inventario:** `HAZYA_INVENTORY_USER_IDS` es una lista independiente de `HAZYA_TEST_USER_IDS`. Una clave compartida de EasyBroker nunca da acceso a todo el Club.
- **Esquema listo para revisar:** `supabase/schema_drafts/hazya_staging_v1.sql` prepara `broker_profiles`, `property_details`, `property_comparables` y `hazya_api_usage` con RLS, más vínculos de propiedad que impiden adjuntar comparables de otro usuario.
- **NO desplegado:** el SQL es un borrador para el proyecto nuevo HAZYA; no es una migración ejecutada. Generar la migración oficial con Supabase CLI después de seleccionar el proyecto correcto y validar el aislamiento entre dos usuarios.
- **Límite comercial:** las cuotas controlan número de peticiones, **no** representan un tope monetario garantizado. Configurar límites de gasto, alertas, costos por token y control del proveedor antes de invitar asesores.
- **Origen de comparables:** EasyBroker sólo da precios publicados por la organización. No equivalen a cierres, y agregar una ficha no la vuelve un comparable válido sin revisión de similitud, fecha, zona y características.

## Bloqueo: NO usar HOUSI Creative Brain
El proyecto **HAZYA Broker OS** ya existe con ref `vkjsvsyuzcxvxuzfvffv` dentro de la organización Housi Mexico, y está `ACTIVE_HEALTHY`. Las tablas y la función se desplegaron **únicamente allí**. El proyecto HOUSI Creative Brain no se modificó.

Costo cotizado de creación: **USD $0 mensuales para este nuevo proyecto** (no incluye costos por consumo externo). No se copiaron datos personales de HOUSI.

## Variables de entorno para la función (Supabase secrets)
Configurar en el servidor, nunca en un archivo de frontend ni en Git:
- `OPENAI_API_KEY`: clave de un proyecto API dedicado a HAZYA con presupuesto y límites.
- `OPENAI_MODEL` (opcional, predeterminado `gpt-4.1-mini`): modelo con Structured Outputs por Responses API.
- `EASYBROKER_API_KEY` (opcional): clave de la cuenta autorizada cuyo inventario se consultará.
- `EASYBROKER_MODE`: `staging` sólo para pruebas ficticias EasyBroker; producción no requiere esta variable.
- `HAZYA_ALLOWED_ORIGINS`: orígenes exactos separados por coma (staging HAZYA, localhost). Nunca `*`.
- `HAZYA_TEST_USER_IDS`: UUID de usuarios de prueba separados por coma. Si queda vacío, el backend rechaza todas las solicitudes.
- `HAZYA_INVENTORY_USER_IDS`: UUID de **usuarios de la misma organización** cuya clave EasyBroker se configuró. Si queda vacío, nunca expone el inventario.
- `SUPABASE_URL` y `SUPABASE_ANON_KEY`: los proporciona el proyecto Supabase que aloje la función.

En Vite, sólo pueden exponerse `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` / publishable key. Nunca API keys externas ni `service_role`.

## Activación por orden
1. **COMPLETADO:** proyecto exclusivo HAZYA creado y RLS instalado; **PENDIENTE:** comprobar aislamiento con dos usuarios de prueba.
2. Configurar secretos, límites de facturación y `HAZYA_TEST_USER_IDS`.
3. Implementar cuotas persistentes por usuario antes de ampliar acceso (pendiente).
4. **COMPLETADO:** función `hazya-property-intelligence` desplegada sólo en HAZYA con `verify_jwt=true`, pero sin permisos de prueba ni claves de IA.
5. Vincular el staging Vite/Netlify al mismo proyecto HAZYA; **no** usar ni sobrescribir el sitio de preventa.
6. Probar en Android: sesión, error sin conexión, importación permitida, consentimiento, respuesta de IA real, valores faltantes, exportación del reporte.
7. Verificar que otro usuario no puede acceder al inventario de terceros. Para multi-tenant, cada cuenta necesita credenciales aisladas; la clave compartida de EasyBroker sólo se acepta en staging para el único equipo autorizado.
8. Al menos 10 llamadas con input distinto, prueba de error/timeout, estimación de costo y revisión de logs sin datos personales.

## Qué está conectado en el código
### Interpretación IA
Se invoca `POST https://api.openai.com/v1/responses` con salida JSON Schema y `store: false`, únicamente después de que el usuario lo autoriza. La clave nunca sale del servidor. El modelo interpreta decisiones a partir de hechos y comparables, **no calcula CMA**: los cálculos siguen un motor determinista. Si falta evidencia, el resultado no debe afirmar precios de mercado, ventas ni ROI neto.

### Fuente de inventario
Se puede consultar `GET https://api.easybroker.com/v1/properties` desde servidor mediante `X-Authorization`; sólo devuelve propiedades a las que tiene acceso esa **organización**. No es un API abierto de todos los anuncios ni de transacciones cerradas. Cada ficha importada se marca como **precio de oferta**, con fecha de consulta. La integración real necesita permiso del titular de la cuenta.

### Contexto macro
La SHF ofrece el Índice de Precios de la Vivienda; se enlaza en la UI como consulta de tendencia de mercado. No es un comparable individual para un avalúo.
- SHF: https://www.gob.mx/shf/documentos/indice-shf-de-precios-de-la-vivienda-en-mexico-2025-a-2026
- EasyBroker: https://dev.easybroker.com/docs/api-de-easybroker
- OpenAI Responses: https://developers.openai.com/api/reference/resources/responses/methods/create
- Supabase Edge Auth: https://supabase.com/docs/guides/functions/auth-headers

## Lo que todavía NO funciona
- Todavía no se configuraron claves externas de OpenAI ni EasyBroker en el backend HAZYA.
- No hay verificación independiente de valores de listings ni consulta de ventas cerradas.
- No hay cuota persistente de tokens/solicitudes ni facturación separada de HAZYA.
- La función protegida está desplegada, pero la aplicación web aún no está publicada como staging y ningún usuario está autorizado.
- El reporte sigue basado en la información capturada y sólo agrega el análisis externo cuando efectivamente se recibe.

**No considerar esto una conexión real hasta que se demuestre el end-to-end con un proyecto HAZYA y cuentas autorizadas.**
