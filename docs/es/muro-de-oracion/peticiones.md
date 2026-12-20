# Peticiones en el panel

## Listado (`/prayer-requests`)

Arriba hay cuatro tarjetas de resumen de la iglesia seleccionada:

| Tarjeta | Qué cuenta |
|---|---|
| Activas | Peticiones en estado *Activa*. |
| Urgentes | Peticiones activas marcadas como urgentes. |
| Respondidas este mes | Peticiones marcadas como respondidas en el mes en curso. |
| Mensajes por revisar | Mensajes de ánimo pendientes de aprobación. Solo hay pendientes si la iglesia exige revisarlos. |

Debajo está la tabla, con búsqueda por título o descripción y estos filtros:

| Filtro | Opciones |
|---|---|
| Estado | Activa, Respondida, Archivada. |
| Visibilidad | Pública, Anónima, Solo equipo pastoral. |
| Categoría | Las siete categorías. |
| Atención | *Solo urgentes* y *Por renovar* (el autor aún no ha confirmado que sigue vigente). |

Búsqueda, filtros, orden y página se guardan en la URL, así que un enlace copiado abre la misma vista.

Columnas: petición (título, categoría y marcas de urgencia o renovación), autor (o *Anónima en muro*), visibilidad, estado, oraciones, mensajes de ánimo y fecha.

Acciones de cada fila, según permisos: ver detalle, marcar como respondida, aprobar, archivar o desarchivar y eliminar.

## Nueva petición (`/prayer-requests/create`)

Sirve para registrar una petición que llegó por otro medio (en persona, por teléfono). Campos:

- **Miembro** (obligatorio): el autor de la petición.
- **Título** (3 a 255 caracteres) y **Descripción** (mínimo 5).
- **Visibilidad** y **Categoría**.
- **Es urgente**: al guardar, avisa de inmediato por push al equipo de intercesores.

## Detalle (`/prayer-requests/{id}`)

La columna principal muestra la petición y, si ya fue respondida, la nota de respuesta.

La tarjeta **Muro de oración** del lateral reúne:

- **Urgencia**: *Marcar como urgente* o *Quitar urgencia*. El aviso push sale una sola vez por petición; si ya se avisó, la marca dice *Urgente · intercesores avisados*.
- **Renovación**: cuándo se pidió renovar, cuándo se renovó, o que aún no se ha pedido.
- **Ver en testimonios**: aparece cuando la respuesta se compartió como testimonio.

Debajo hay tres pestañas con la actividad, que cargan más resultados a medida que se piden:

| Pestaña | Contenido |
|---|---|
| Mensajes de ánimo | Cada mensaje con su estado (*Publicado*, *Por revisar*, *Oculto*). Con `moderate_prayer_requests` se puede aprobar, ocultar o volver a mostrar. Un mensaje oculto indica quién lo ocultó. |
| Actualizaciones | Las novedades que publicó el autor. |
| Quiénes oran | Los miembros que marcaron que están orando. |

## Moderación

- **Aprobar**: marca la petición como revisada (aparece la marca *Moderada* con la fecha).
- **Archivar / Desarchivar**: saca la petición del muro sin borrarla, o la devuelve.
- **Eliminar**: la borra definitivamente.

## Marcar como respondida

El diálogo pide una **nota de respuesta** (opcional, hasta 2000 caracteres) y ofrece:

- **Compartir como testimonio**: crea un testimonio *pendiente de aprobación* en el módulo Testimonios con la nota como contenido. En ese caso la nota es obligatoria.
- **Publicar el testimonio de forma anónima**.

La petición pasa a *Respondida* y deja de pedir renovación.
