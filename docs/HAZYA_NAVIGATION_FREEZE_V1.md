# HAZYA Broker OS — Congelación de estructura para primeras pruebas

**Versión:** estructura de pruebas V1 · **Fecha:** 8 de diciembre de 2026  
**Estado:** revisión en rama, sin publicar ni fusionar.  
**Objetivo:** que la primera prueba se sienta como una plataforma completa, aunque parte de los flujos estén simulados. Sin duplicar sistemas.

## Qué significa “100% listo para primeras pruebas”
1. **Todas las áreas se ven y se abren.** Ningún botón visible queda sin comportamiento: navega, abre una pantalla o ejecuta una simulación **identificada como DEMO**.
2. **Base mínima real y segura:** inicio de sesión con base de datos de staging; alta/lectura de clientes y propiedades; Smart Intake de texto; confirmación humana; expediente 360 básico. La conexión real y RLS quedan pendientes de QA en ambiente aislado.
3. **Recorrido comercial completo para demostración:** Captar/registrar cliente → definir necesidad → matching demo → Club HOUSI/alianza demo → ficha/comunicación demo → siguiente acción.
4. **Móvil primero:** menú compacto, botones alcanzables, páginas legibles, sin scroll horizontal, estados de error y sin sesión.
5. **Verdad de producto:** AVAILABLE (verificado), BETA (parcial), DEMO (simulado), CONNECTABLE (integración realmente disponible), COMING SOON (sin implementación). No fingir IA real.

## Navegación: sólo cinco áreas superiores
| Área principal | Acceso | Contenido |
|---|---|---|
| **Inicio** | HAZYA Command | ¿Qué necesitas resolver?, Daily Focus, búsqueda global, acciones rápidas |
| **Operaciones** | Propiedades, Clientes, Pipeline, Agenda, Documentos | Smart Intake, Property 360, Client 360, Inbox, memoria, Deal Desk, acuerdos, citas, Approval Center |
| **HAZYA IA** | Intelligence, Matching, Marketing, Reportes | Market Radar, Capture, Seller Intelligence, Decision Engine, especialistas/skills, Campaign OS, broker site, análisis |
| **Club HOUSI** | Club y Academy | Comunidad, directorio, alianzas, grupos, mensajes, Academy, eventos, beneficios, marketplace, News, membresía |
| **Más** | Ajustes | Broker Profile, onboarding, integraciones, Import Center, Team Mode, privacidad, planes |

**HAZYA es producto tecnológico. HOUSI es comunidad y respaldo. HOUSI HUB es un espacio físico/beneficio opcional.** La edición experimental de “edificio de agentes IA” sigue como proyecto distinto.

## Club HOUSI — 12 pantallas incluidas en el shell
1. Mi Club
2. Comunidad / Muro (crear y filtrar posts DEMO)
3. Directorio de asesores (solicitar contacto DEMO)
4. Alianzas (solicitud + calculadora orientativa de comisiones)
5. Grupos por región/temática
6. Mensajes (chat local DEMO)
7. HOUSI Academy (rutas y progreso DEMO)
8. Eventos (RSVP DEMO)
9. Beneficios y proveedores (requisitos)
10. Marketplace de servicios y oportunidades
11. HOUSI News (plantilla y edición de ejemplo)
12. Mi membresía (estado no conectado, sin membresías ficticias presentadas como reales)

## 53 capacidades secundarias
**Un solo catálogo tipado:** `src/lib/workspaceCatalog.ts`. Cada capacidad tiene ID único, título, explicación, estado, llamada a la acción y flujo. El usuario accede desde la sección contextual o desde la búsqueda global; no se muestran 53 opciones de golpe.

**Estados de ejecución:**
- Operación principal: formularios reales de propiedad/cliente cuando Supabase tenga sesión válida.
- Smart Intake: interpretación local de texto, con confirmación manual para guardar sólo 3 campos actualmente compatibles.
- Resto: UI navegable y flujos demostrativos. El estado cambia sólo cuando existe una implementación comprobada.
- Publicación a canales, WhatsApp, contratos, campañas y pagos **nunca se ejecutan automáticamente**.

## Criterios de aceptación que bloquean la demo
- [ ] Navegar 5 áreas y 12 páginas de Club en Android (ancho 390 px) y desktop.
- [ ] Abrir al menos una capacidad de cada uno de los 8 workspaces y completar/reiniciar su simulación.
- [ ] Búsqueda global por nombre de cliente, propiedad y capacidad; acciones rápidas funcionan.
- [ ] Crear una publicación HOUSI demo, solicitar colaboración demo, calcular comisión, escribir mensaje demo, registrar asistencia demo.
- [ ] Registrar cliente real en staging; confirmar que otro usuario no puede verlo ni modificarlo.
- [ ] Registrar propiedad real en staging; consultar, verificar validación y errores.
- [ ] Smart Intake texto → formulario → revisión → guardar → Property 360.
- [ ] Recorrido comercial continuo, sin botones muertos ni pasos imposibles.
- [ ] Cero errores de consola y de compilación; pruebas automatizadas del mapa y seguridad.
- [ ] Validar acceso, permisos, privacidad y ausencia de credenciales en repositorio.
- [ ] Verificar responsive, contraste, tamaños táctiles y estados vacíos.
- [ ] Enlace privado de staging revisado, **distinto de la landing de preventa**.
  
## Ventana sugerida: 10–20 días desde el 8 de diciembre
- **8–12 dic:** cerrar mapa completo, navegación y Club, corregir rutas y pruebas unitarias.
- **13–18 dic (día 10):** QA del núcleo operativo en staging (login, clientes, propiedades, Smart Intake) y recorrido demo de principio a fin.
- **19–23 dic (día 15):** probar con asesores reales, pulir flujos, textos y módulos simulados.
- **24–28 dic (día 20):** cierre de errores, seguridad, móvil y demo privada revisada.

Este calendario es una guía de ejecución, no prueba que el backend ya esté conectado ni promesa de despliegue automático.

## Exclusiones explícitas
No alterar la landing HAZYA Founder 50, sus contadores, formularios o Netlify. No publicar HAZYA al público, no fusionar cambios a `main`, no crear cuentas, no activar servicios pagados y no usar contactos reales en demos sin consentimiento.

## Reglas para no volver a perder la estructura
- Una funcionalidad = un identificador y un área responsable.
- ClubHOUSI centraliza los 12 espacios comunitarios; Academy entra allí.
- No crear un nuevo módulo cuando puede ser una subsección del existente.
- Si se simula, siempre marcarlo como DEMO. No usar datos ficticios como hechos.
- Cada nuevo botón necesita destino, estado, propietario funcional y prueba.
