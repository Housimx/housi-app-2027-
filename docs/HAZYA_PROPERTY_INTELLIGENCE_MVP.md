# HAZYA Property Intelligence · MVP de pruebas

Estado: **DEMO operativa, orquestación visual simulada**, 8 de diciembre de 2026. Se conserva como subflujo de Property 360. No es un producto ni menú independiente.

## Entrada única
HAZYA Command → Propiedades → Smart Intake → Property Intelligence. También puede abrirse desde una propiedad existente.

Información aceptada en esta primera versión: título, ciudad, dirección, precio anunciado, superficie, renta mensual declarada, fotografías disponibles (cantidad), autorización comercial, documentos declarados, y comparables que el broker ingresa con fuentes.

En desarrollo para la beta: audio/fotos/PDF/URL reales, transcripción, lectura de fuentes públicas, importación, validación de documentos y almacenamiento persistente del expediente completo.

## Especialistas conceptualizados
1. **CMA/Pricing:** precio por m², mediana de comparables y rango mecánico sin ajustes.
2. **Investment:** yield bruto cuando hay precio y renta; no afirmar ROI o cap rate neto sin costos.
3. **Location:** información de barrio/geografía por conectar; no inventar datos locales.
4. **Market:** inventario, días en mercado y demanda por conectar; no inventar cifras.
5. **Commercial:** riesgos, argumentos y recomendación preliminar.
6. **Content:** descripción generada desde campos dados, sin afirmaciones externas.
7. **Owner Report:** plantilla imprimible de seis páginas mediante navegador; permite Guardar como PDF.

El panel simula la secuencia de trabajo de siete especialistas y **no invoca siete agentes reales**. No se ejecuta scraping, IA generativa ni llamadas a portales.

## Qué entrega
- Propiedad, información aportada y pendientes.
- CMA orientativo solamente con **dos o más** comparables con precio, m² y una fuente escrita. Sin fuente, no cuenta.
- Rentabilidad **bruta** opcional.
- Recomendación de acción: pedir información, esperar, revisar precio y material comercial.
- HAZYA Score de seis dimensiones exclusivamente en el caso ficticio precargado, marcado DEMO. En casos reales, N/D hasta disponer de datos fiables.
- Un borrador de copy sin prometer características o ubicación que no consten.
- Owner Report de seis páginas: portada, descripción, CMA, inversión/ubicación, posicionamiento, próximos pasos.

## Reglas de fiabilidad
- No usar comparables ficticios como evidencia de mercado.
- Los porcentajes orientativos no sustituyen avalúo certificado.
- No afirmar rentabilidad neta sin gastos, impuestos, vacancia y mantenimiento.
- No realizar publicaciones, campañas ni envíos sin autorización.
- No retener direcciones o datos personales de propietarios fuera de una base autorizada.
- Separar siempre: proporcionado, calculado, simulado, no disponible.

## Integración de arquitectura
La unidad fuente sigue siendo `Property 360`. `Property Intelligence` **no crea otro CRM**, no duplica captación y reutiliza Smart Intake. El agente `Property Manager` es una responsabilidad conceptual. Los especialistas/skills deberán tener esquema, herramientas autorizadas, registro de ejecución, referencias a datos y aprobación humana antes de integrarse a un backend.

## Próximo entregable de producto
1. Conectar más campos de propiedad a persistencia de staging con RLS revisado.
2. Permitir cargar archivos autorizados y extraer con revisión campo por campo.
3. Consultar comparables reales desde proveedores permitidos con fecha y trazabilidad.
4. Separar un motor calculador independiente de agentes generativos en backend.
5. Incorporar reintentos, costos, límites de IA y permisos de usuario.
6. End-to-end real en Android: de entrada a Owner Report exportable, sin datos falsos.

**No modificar la landing Founder 50 ni fusionar a main antes de QA en staging.**
