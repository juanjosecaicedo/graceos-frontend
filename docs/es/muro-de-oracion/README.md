# Muro de oración

El muro de oración reúne las peticiones de oración de la iglesia. Los miembros las publican desde la app IUMEC, oran por las de los demás, dejan mensajes de ánimo y cuentan cómo se respondieron. El panel web modera el muro, registra peticiones en nombre de un miembro, avisa a los intercesores cuando algo es urgente y convierte las respuestas en testimonios.

## Contenido

| Documento | De qué trata |
|---|---|
| [Peticiones en el panel](peticiones.md) | Listado, filtros, tarjetas de resumen, crear una petición, detalle, moderación y marcar como respondida. |
| [Ajustes del muro](ajustes.md) | Equipo de intercesores, renovación automática, mensajes de ánimo, categorías visibles y la opción del sistema para ver peticiones de otras iglesias. |
| [El muro en la app](app.md) | Lo que ve y hace el miembro: publicar, *Orar ahora*, ánimo, actualizaciones, renovación y testimonio. |
| [Referencia técnica](referencia-tecnica.md) | Estructura del módulo, endpoints, tarea programada, notificaciones push y traducciones. |

## Dónde está en el panel

| Pantalla | Ruta | Qué se hace |
|---|---|---|
| Peticiones de oración | `/prayer-requests` | Tarjetas de resumen, filtros y tabla de peticiones. Los filtros se guardan en la URL. |
| Nueva petición | `/prayer-requests/create` | Registrar una petición en nombre de un miembro. |
| Detalle | `/prayer-requests/{id}` | Petición, tarjeta del muro (urgencia, renovación, testimonio), mensajes de ánimo, actualizaciones y quiénes oran. |
| Ajustes del muro | `/prayer-requests/settings` | Reglas del muro para la iglesia seleccionada. |
| Configuración › Muro de oración | `/settings/prayer-wall` | Si el muro de la app muestra también las peticiones de otras iglesias (para todo el sistema). |

El menú lo muestra en **Comunidad › Peticiones de Oración**.

## Permisos

| Permiso | Constante | Qué permite |
|---|---|---|
| `view_prayer_requests` | `PERMISSIONS.PRAYER_REQUESTS.VIEW` | Entrar al módulo, ver peticiones, su actividad y los ajustes. |
| `create_prayer_requests` | `PERMISSIONS.PRAYER_REQUESTS.CREATE` | Crear peticiones en nombre de un miembro. |
| `edit_prayer_requests` | `PERMISSIONS.PRAYER_REQUESTS.EDIT` | Editar peticiones, marcarlas o quitarles la urgencia y marcarlas como respondidas. |
| `delete_prayer_requests` | `PERMISSIONS.PRAYER_REQUESTS.DELETE` | Eliminar peticiones. |
| `moderate_prayer_requests` | `PERMISSIONS.PRAYER_REQUESTS.MODERATE` | Aprobar, archivar y desarchivar peticiones; aprobar u ocultar mensajes de ánimo; cambiar los ajustes del muro; marcar como respondida. |

Todo se limita a las iglesias del usuario, salvo los usuarios del sistema (`is_system`), que ven todas.

## Glosario

- **Visibilidad**: *Pública* (en el muro con el nombre del autor), *Anónima* (en el muro sin nombre; el equipo pastoral sí lo ve) o *Solo equipo pastoral* (no sale en el muro).
- **Categoría**: Salud, Familia, Finanzas, Trabajo y estudios, Salvación, Vida espiritual u Otra. La lista es fija; cada iglesia puede ocultar las que no use.
- **Urgente**: la petición avisa una sola vez por push a los intercesores (y, si está activado, a los pastores) y aparece primero en *Orar ahora*.
- **Mensaje de ánimo**: texto corto que un miembro deja en una petición ajena. Puede requerir revisión antes de publicarse.
- **Actualización**: novedad que el autor publica sobre su propia petición.
- **Renovación**: pasado cierto tiempo, la app le pregunta al autor si la petición sigue vigente. Si no responde, se archiva sola.
- **Respondida**: la petición se cierra con una nota; opcionalmente se comparte como testimonio, que queda pendiente de aprobación en *Testimonios*.
