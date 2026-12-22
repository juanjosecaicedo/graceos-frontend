# El muro en la app IUMEC

El miembro entra desde el menú lateral, *Oración*. Si la app aún no sabe quién es, le pide su número de documento.

Si la opción del sistema *Mostrar peticiones de otras iglesias* está activa, el muro y *Orar ahora* incluyen también las peticiones públicas y anónimas de las demás iglesias, con el nombre de su iglesia.

## Publicar una petición

Título, descripción, categoría, visibilidad y si es urgente. Las categorías ocultas en los ajustes de la iglesia no aparecen. Una petición urgente avisa a los intercesores de inmediato.

## Orar ahora

Un modo de una petición a la vez para orar por varias seguidas. Muestra primero las urgentes y luego las que menos oraciones tienen. No incluye las propias ni las que el miembro ya marcó. Al tocar *Estoy orando* se pasa a la siguiente y el autor recibe un aviso.

## Detalle de una petición

- **Ánimo**: escribir un mensaje corto (si la iglesia lo permite). Si la iglesia revisa los mensajes, el miembro ve que el suyo está pendiente.
- **Actualizaciones**: el autor puede publicar novedades; los demás las ven en orden.
- **Quiénes oran**: cuántos están orando.

## Sus propias peticiones

- **Renovar**: cuando la app pregunta si la petición sigue vigente, el autor puede renovarla, archivarla o marcarla como respondida.
- **Respondida**: el autor cuenta cómo fue respondida y puede compartirlo como testimonio (anónimo o con su nombre). El testimonio queda pendiente de aprobación en el panel.

## Notificaciones push

| Tipo | Cuándo llega | Quién la recibe |
|---|---|---|
| `prayer_urgent` | Una petición se marca urgente. | Intercesores y, si está activado, pastores. |
| `prayer_received` | Alguien marca que está orando. | El autor. |
| `prayer_encouragement` | Se publica un mensaje de ánimo. | El autor. |
| `prayer_renewal` | La petición cumple el plazo de renovación. | El autor. |

Todas abren el muro de oración en la app.
