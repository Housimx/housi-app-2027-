# HAZYA Property Intelligence — conexiones reales · staging (NO desplegado)

**Estado:** backend y frontend preparados, **no activados**. Última revisión: 9 de diciembre de 2026.

## Dónde está el código
- `src/components/PropertyIntelligenceDemo.tsx`: flujo visual que distingue simulación, oferta documentada e interpretación mediante IA.
- `src/lib/remoteIntelligence.ts`: invocación del backend autenticado a través de `supabase.functions.invoke`.
- `supabase/functions/hazya-property-intelligence/index.ts`: función independiente que valida usuario, reduce datos, consulta un proveedor de IA y/o inventario EasyBroker.
- `tests/connected-property-intelligence.test.mjs`: revisiones de seguridad y acceso.

## Bloqueo: NO usar HOUSI Creative Brain
La cuenta Supabase conectada sólo mostró un proyecto existente: **HOUSI Creative Brain**. Es un proyecto distinto, no es el backend de HAZYA. No se ha desplegado ninguna función ni hecho DDL sobre ese proyecto.

Para pruebas reales, elegir / crear un proyecto Supabase **exclusivo HAZYA**. La creación de un proyecto puede implicar cargos; confirmar organización y costo antes de crearlo. No copiar datos personales de HOUSI como semilla.

## Variables de entorno para la función (Supabase secrets)
Configurar en el servidor, nunca en un archivo de frontend ni en Git:
- `OPENAI_API_KEY`: clave de un proyecto API dedicado a HAZYA con presupuesto y límites.
- `OPENAI_MODEL` (opcional, predeterminado `gpt-4.1-mini`): modelo con Structured Outputs por Responses API.
- `EASYBROKER_API_KEY` (opcional): clave de la cuenta autorizada cuyo inventario se consultará.
- `EASYBROKER_MODE`: `staging` sólo para pruebas ficticias EasyBroker; producción no requiere esta variable.
- `HAZYA_ALLOWED_ORIGINS`: orígenes exactos separados por coma (staging HAZYA, localhost). Nunca `*`.
- `HAZYA_TEST_USER_IDS`: UUID de usuarios de prueba separados por coma. Si queda vacío, el backend rechaza todas las solicitudes.
- `SUPABASE_URL` y `SUPABASE_ANON_KEY`: los proporciona el proyecto Supabase que aloje la función.

En Vite, sólo pueden exponerse `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` / publishable key. Nunca API keys externas ni `service_role`.

## Activación por orden
1. Elegir proyecto Supabase HAZYA, comprobar RLS y autenticación con dos usuarios de prueba.
2. Configurar secretos, límites de facturación y `HAZYA_TEST_USER_IDS`.
3. Implementar cuotas persistentes por usuario antes de ampliar acceso (pendiente).
4. Desplegar la función `hazya-property-intelligence` **solamente** en HAZYA, con `verify_jwt=true`.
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
- Ningún proveedor tiene clave configurada en un backend dedicado.
- No hay verificación independiente de valores de listings ni consulta de ventas cerradas.
- No hay cuota persistente de tokens/solicitudes ni facturación separada de HAZYA.
- No se despliega ni publica a usuarios reales.
- El reporte sigue basado en la información capturada y sólo agrega el análisis externo cuando efectivamente se recibe.

**No considerar esto una conexión real hasta que se demuestre el end-to-end con un proyecto HAZYA y cuentas autorizadas.**
