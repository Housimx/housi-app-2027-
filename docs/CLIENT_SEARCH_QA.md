# HAZYA · perfil de búsqueda y coincidencias por reglas

Rama de desarrollo sobre el Sprint 0. Sin publicación ni cambios al registro Founder 50.

## Alcance

- El asesor guarda un perfil de búsqueda por cliente: ciudad, presupuesto máximo y recámaras mínimas. La tabla `client_searches` tiene FK compuesta al contacto del mismo dueño, RLS con `auth.uid()` y deniega acceso anónimo.
- El módulo de clientes consulta únicamente las propiedades propias y sus recámaras declaradas en `property_details`. Filtra coincidencias exactas por ciudad, precio anunciado y recámaras conocidas. Muestra la razón de cada coincidencia y enlaza al seguimiento del cliente y la propiedad.
- Sin criterios, no se muestra coincidencia. Si faltan recámaras y el cliente las exige, la propiedad se excluye. No hay fuentes externas, IA, promesa de disponibilidad ni envío de mensajes.
- El resto del perfil financiero, conversaciones e inventario externo sigue pendiente.

## Orden de integración

1. La migración `0005_client_search.sql` se aplicó después de 0004 al proyecto HAZYA `vkjsvsyuzcxvxuzfvffv` el 20/12/2026. No se ejecutó en HOUSI Creative Brain. Se comprobaron la tabla, FK compuesta, RLS y políticas.
2. Ejecutar `npm run test:auth` con dos cuentas sintéticas autorizadas. La prueba cubre recarga de perfil, coincidencia, paso a tarea, acceso anónimo y cruces entre dueños.
3. Verificar capturas de 1366×860 y 390×844 y errores de consola antes de desplegar la aplicación.

**Estado:** código, pruebas locales y migración aplicados; la E2E remota sigue pendiente. Auth tiene una cuenta confirmada y ninguna de las dos identidades QA previstas. No afirmar que el matching está operativo para usuarios externos hasta pasar esos controles.

**Prueba anónima real:** peticiones REST a `client_searches` con la clave pública del proyecto devolvieron `42501 permission denied` tanto en `SELECT` como en `INSERT`. No se creó ninguna fila. La inspección de privilegios confirmó `anon_select=false` y `anon_insert=false` también en `followup_tasks`. Esto no sustituye la prueba cruzada de dos usuarios autenticados.

**Rollback:** revertir el componente. La tabla opcional puede quedar sin uso; exportar perfiles antes de eliminarla mediante una migración posterior revisada.
