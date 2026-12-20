# HAZYA · perfil de búsqueda y coincidencias por reglas

Rama de desarrollo sobre el Sprint 0. Sin publicación ni cambios al registro Founder 50.

## Alcance

- El asesor guarda un perfil de búsqueda por cliente: ciudad, presupuesto máximo y recámaras mínimas. La tabla `client_searches` tiene FK compuesta al contacto del mismo dueño, RLS con `auth.uid()` y deniega acceso anónimo.
- El módulo de clientes consulta únicamente las propiedades propias y sus recámaras declaradas en `property_details`. Filtra coincidencias exactas por ciudad, precio anunciado y recámaras conocidas. Muestra la razón de cada coincidencia y enlaza al seguimiento del cliente y la propiedad.
- Sin criterios, no se muestra coincidencia. Si faltan recámaras y el cliente las exige, la propiedad se excluye. No hay fuentes externas, IA, promesa de disponibilidad ni envío de mensajes.
- El resto del perfil financiero, conversaciones e inventario externo sigue pendiente.

## Orden de integración

1. Revisar la migración `0005_client_search.sql` en el proyecto HAZYA, después de 0004; no ejecutarla en HOUSI Creative Brain.
2. Aplicar en staging protegido y ejecutar `npm run test:auth` con dos cuentas sintéticas autorizadas. La prueba cubre recarga de perfil, coincidencia, paso a tarea, acceso anónimo y cruces entre dueños.
3. Verificar capturas de 1366×860 y 390×844 y errores de consola antes de desplegar la aplicación.

**Estado:** código y pruebas locales disponibles; migración y E2E remotos pendientes. No afirmar que el matching está operativo para usuarios externos hasta pasar esos controles.

**Rollback:** revertir el componente. La tabla opcional puede quedar sin uso; exportar perfiles antes de eliminarla mediante una migración posterior revisada.
