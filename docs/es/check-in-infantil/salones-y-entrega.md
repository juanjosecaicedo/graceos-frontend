# Salones, avisos y entrega

## Vista del salón (`/kids-checkin/rooms/{id}`)

Requiere `operate_kids_checkin`. Muestra a los niños que están **ahora** en el salón (check-in de hoy, sin entregar), con:

- Nombre y edad.
- **Alergia** destacada en rojo. Los niños con alergias aparecen primero.
- Notas médicas o de cuidado que registraron los padres.
- La nota que dejó la estación.
- El estado del último aviso a los padres (*Avisado, sin respuesta*, *Va en camino*, *No puede ir*) y quién respondió.

La lista se actualiza sola cada 15 segundos.

## Avisar a los padres

*Avisar a los padres* abre un diálogo con el motivo:

- Está llorando
- Necesita cambio de pañal
- Se siente mal
- Otro motivo (en ese caso hay que escribir el mensaje)

Los acudientes reciben un push (*{niño} te necesita*). En la app responden:

- **Voy en camino**: el maestro lo ve en la tarjeta del niño.
- **No puedo ir**: se reenvía el aviso a los demás acudientes de la familia.

Los avisos que pasan 5 minutos sin respuesta aparecen en el panel en vivo.

## Entrega segura (`/kids-checkin/check-ins/{id}/checkout`)

1. **Código de la etiqueta** (si *Exigir código al entregar* está activo): 4 casillas. Al escribir el cuarto carácter se valida contra el código del niño y se ve un check verde o una cruz roja. No distingue mayúsculas de minúsculas.
2. **¿Quién lo recoge?**: la lista de personas autorizadas y vigentes de la familia, acudientes primero. Cada una muestra la **foto que subieron los padres** desde la app, el parentesco y los últimos 4 dígitos del documento. Si falta la foto, se indica en rojo.
3. **Otra persona**: si quien recoge no está en la lista, se escribe su nombre.

Al tocar *Entregar*:

- Con una persona de la lista y el código correcto, el niño queda *Entregado*.
- Con *Otra persona* y *Un líder aprueba a quien no está en la lista* activo, la entrega queda **pendiente**: los acudientes reciben un push y un líder con `approve_kids_pickups` la aprueba o rechaza desde el panel en vivo. Si el ajuste está apagado, se entrega directamente.
- Con un código incorrecto, la entrega se rechaza.

Las fotos son privadas: el panel las pide a través de su propio proxy autenticado y nunca tienen una URL pública.
