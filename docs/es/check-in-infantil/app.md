# El check-in en la app IUMEC

El acudiente entra desde el menú lateral, **Mis niños**. Si la app aún no sabe quién es, le pide su número de documento. Disponible desde la versión **1.55.0** (la 1.55.1 corrige la foto de las personas autorizadas).

> Solo los **acudientes** de una familia (cabeza de familia, cónyuge o contacto principal) pueden usar *Mis niños*. La app no crea familias: si el miembro no pertenece a una, o no es acudiente, verá *Solo los acudientes de la familia pueden hacer esto*. La familia se crea desde el panel, en el módulo Familias.

## Mis niños

- **Tarjeta del check-in de hoy** (si hay uno): el **QR** para la estación mientras los niños están en pre-check-in, el **código de recogida** en grande y el estado de cada niño (*Pre-check-in*, *En salón*, *Entregado* y quién lo recogió).
- **Tu hijo te necesita**: si un maestro avisó, aparece arriba una tarjeta roja con el motivo y dos botones, *Voy en camino* y *No puedo ir*.
- **Tus hijos**: cada niño con su edad, su salón sugerido y su alergia. Al tocarlo se editan las **alergias** y las **notas médicas o de cuidado** que verá el maestro.
- **Agregar niño**: nombres, apellidos y fecha de nacimiento (obligatorios), y alergias y notas (opcionales). El niño se agrega a la familia con parentesco *hijo/a*.

Se actualiza deslizando hacia abajo.

## Pre-check-in

Aparece si la iglesia tiene activo *Pre-check-in desde la app*, hay servicios hoy y la familia tiene niños.

1. Elegir el servicio de hoy.
2. Marcar a los niños que van.
3. *Generar código QR*.

La tarjeta de hoy muestra el QR y el código. Si ya hay un check-in hoy, el botón dice *Agregar otro niño al check-in*; si se elige el mismo servicio, los niños nuevos se suman al mismo código.

## Personas autorizadas

Lista de quién puede recoger a los niños. Los acudientes están siempre y no se pueden quitar.

- **Agregar persona**: nombre completo (obligatorio), parentesco, últimos 4 dígitos del documento y **foto de la cara (obligatoria)**, tomada con la cámara o elegida de la galería.
- **Cambiar foto / Subir foto**: también para los propios acudientes, que al principio no tienen foto.
- **Quitar de la lista**.

Las fotos se suben desde la app y se guardan en privado en el servidor. Solo las ven la propia familia en la app y los maestros con `operate_kids_checkin` al entregar.

## Notificaciones push

| Tipo | Cuándo llega |
|---|---|
| `kids_checkin_alert` | Un maestro avisa que el niño necesita a sus padres, o el aviso se reenvía porque el otro acudiente no puede ir. |
| `kids_checkin_pickup_requested` | Alguien que no está en la lista quiere recoger al niño; un líder lo está revisando. |
| `kids_checkin_checked_out` | El niño fue entregado (si la iglesia lo tiene activado). |

Todas abren *Mis niños*.
