# Panel en vivo, salones y ajustes

## Panel en vivo (`/kids-checkin`)

Requiere `view_kids_checkin` u `operate_kids_checkin`. Se actualiza cada 15 segundos.

- **Tarjetas**: niños en salones, familias con check-in hoy y niños entregados.
- **Salones**: ocupación (`niños / cupo` con barra), **maestros necesarios** (niños ÷ *niños por maestro*, redondeado hacia arriba) y cuántos niños con alergias hay. Cada salón abre su vista.
- **Entregas por aprobar**: quién quiere recoger a qué niño y en qué salón, con *Aprobar* y *Rechazar* (`approve_kids_pickups`).
- **Avisos sin respuesta**: avisos a los padres con más de 5 minutos sin respuesta.

Botones de acceso: *Abrir estación* (`operate_kids_checkin`), *Salones* y *Ajustes* (`manage_kids_checkin`).

## Salones (`/kids-checkin/rooms`)

Tarjetas con el nombre, el rango de edad, la ocupación de hoy y la ubicación. Con `manage_kids_checkin` se crean, editan y eliminan.

| Campo | Notas |
|---|---|
| Nombre | Obligatorio. |
| Edad mínima y máxima | Se escriben en **años + meses** y se guardan en meses. La máxima debe ser mayor o igual a la mínima. |
| Cupo | Vacío = sin límite. |
| Niños por maestro | Para calcular los maestros necesarios. |
| Ubicación | Texto libre (ej. "Segundo piso"). |
| Activo | Los salones inactivos no se sugieren ni se ofrecen en la estación. |

Eliminar un salón conserva los check-ins anteriores.

## Ajustes (`/kids-checkin/settings`)

Por iglesia. Requiere `manage_kids_checkin`.

### Seguridad

| Opción | Por defecto | Efecto |
|---|---|---|
| Exigir código al entregar | Sí | El maestro debe escribir el código de recogida. |
| Mostrar foto al entregar | Sí | Se guarda, pero **aún no se aplica**: la pantalla de entrega siempre muestra las fotos. |
| Un líder aprueba a quien no está en la lista | Sí | Si se apaga, cualquiera con el código puede recoger. |
| Avisar a la familia al entregar | Sí | Push con quién recogió y a qué hora. |

### Check-in

| Opción | Por defecto | Efecto |
|---|---|---|
| Pre-check-in desde la app | Sí | Los padres pueden generar el QR desde *Mis niños*. |
| Asignar salón por edad | Sí | La estación y la app sugieren el salón según la edad. |
| Bloquear salón lleno | No | La estación rechaza el check-in cuando el salón alcanzó su cupo. El pre-check-in desde la app no lo bloquea; el cupo se valida al confirmar en la estación. |
| Abrir check-in (minutos antes) | 45 | Se guarda (0–240), pero **aún no se aplica**: hoy se puede hacer check-in en cualquier momento del día del servicio. |

### Etiquetas

| Opción | Por defecto | Efecto |
|---|---|---|
| Alergias en la etiqueta | Sí | Destaca las alergias. |
| Etiqueta para el acudiente | Sí | Con el código de recogida. |
| Etiqueta digital en la app | Sí | Los padres ven el código y el salón en la app. |

Las tres opciones de etiquetas **se guardan pero aún no cambian nada**: hoy la etiqueta digital siempre muestra el código y las alergias. Se aplicarán cuando se integre la impresora.
