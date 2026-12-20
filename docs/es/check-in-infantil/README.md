# Check-in infantil

El check-in infantil registra a los niños que entran a los salones durante un servicio y garantiza que solo los recoja quien debe. Los padres pueden hacer el **pre-check-in** desde la app IUMEC y llegar con un QR; los voluntarios confirman en la **estación**, los maestros ven a los niños de su salón con sus alergias, avisan a los padres si un niño los necesita y hacen la **entrega segura** con el código de recogida.

> La impresión de etiquetas aún no está disponible. Por ahora la etiqueta es **digital**: se ve en la pantalla de la estación y en la app de los padres.

## Contenido

| Documento | De qué trata |
|---|---|
| [Flujo de un domingo](flujo.md) | El recorrido completo, de la casa de la familia a la entrega del niño. |
| [Estación de check-in](estacion.md) | Escanear el QR o buscar la familia, elegir niños y salón, y la etiqueta digital. |
| [Salones, avisos y entrega](salones-y-entrega.md) | La vista del maestro, el aviso *Tu hijo te necesita* y la entrega con código, foto y aprobación de líder. |
| [Panel en vivo, salones y ajustes](panel-y-ajustes.md) | El tablero del día, el CRUD de salones y todas las reglas configurables. |
| [El check-in en la app](app.md) | *Mis niños*, pre-check-in, personas autorizadas con foto y respuesta a los avisos. |
| [Referencia técnica](referencia-tecnica.md) | Estructura del módulo, endpoints, permisos, notificaciones push y almacenamiento de fotos. |

## Dónde está en el panel

| Pantalla | Ruta | Qué se hace |
|---|---|---|
| Panel en vivo | `/kids-checkin` | Niños en salones, familias, entregados, ocupación por salón, entregas por aprobar y avisos sin respuesta. |
| Estación | `/kids-checkin/station` | Hacer el check-in de una familia. |
| Salones | `/kids-checkin/rooms` | Salones de la iglesia con su ocupación de hoy. |
| Nuevo / editar salón | `/kids-checkin/rooms/create` · `/kids-checkin/rooms/{id}/edit` | Formulario del salón. |
| Salón | `/kids-checkin/rooms/{id}` | Vista del maestro: niños presentes, avisar a los padres, entregar. |
| Entrega | `/kids-checkin/check-ins/{id}/checkout` | Entrega segura de un niño. |
| Ajustes | `/kids-checkin/settings` | Reglas de seguridad, check-in y etiquetas. |

El menú lo muestra en **Comunidad › Check-in infantil**. Todas las pantallas trabajan sobre la iglesia seleccionada.

## Permisos

| Permiso | Constante | Qué permite |
|---|---|---|
| `view_kids_checkin` | `PERMISSIONS.KIDS_CHECKIN.VIEW` | Ver el panel en vivo y la lista de salones. |
| `operate_kids_checkin` | `PERMISSIONS.KIDS_CHECKIN.OPERATE` | Usar la estación, ver los salones y sus niños con alergias, avisar a los padres y entregar niños. Es el permiso de voluntarios y maestros. |
| `approve_kids_pickups` | `PERMISSIONS.KIDS_CHECKIN.APPROVE` | Aprobar o rechazar que recoja a un niño alguien que no está en la lista de la familia. |
| `manage_kids_checkin` | `PERMISSIONS.KIDS_CHECKIN.MANAGE` | Crear, editar y eliminar salones, y cambiar los ajustes. |

La migración de los permisos los asigna al rol **ADMIN**. A los demás roles hay que dárselos desde *Roles*.

## Glosario

- **Familia y acudientes**: el check-in usa las familias del módulo Familias. Son **acudientes** la cabeza de familia, el cónyuge y quien esté marcado como contacto principal. Los **niños** son los miembros activos con parentesco *hijo/a*.
- **Pre-check-in**: el acudiente elige el servicio y los niños desde la app y recibe un QR. Los niños quedan en estado *Pre-check-in* hasta que la estación los confirma.
- **Check-in**: la estación confirma a los niños; quedan *En salón*.
- **Código de recogida**: 4 caracteres (sin 0, O, 1 ni I para evitar confusiones), único por iglesia y día. Lo tiene el acudiente en la etiqueta o en la app y se pide al recoger.
- **Personas autorizadas**: los acudientes, más quienes ellos agreguen desde la app **con foto**. Pueden tener fecha de vencimiento.
- **Entrega**: el niño pasa a *Entregado*, con quién lo recogió y a qué hora.
- **Aviso** (*Tu hijo te necesita*): push del maestro a los acudientes cuando un niño llora, necesita cambio de pañal, se siente mal u otro motivo.
