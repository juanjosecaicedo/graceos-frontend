# Estación de check-in

Ruta: `/kids-checkin/station`. Requiere `operate_kids_checkin`.

## Servicio

Arriba se elige el **servicio de hoy** (los servicios del día que no estén cancelados para esta fecha). Se selecciona el primero por defecto. Si hoy no hay servicios, el check-in se registra sin servicio.

## Encontrar a la familia

Hay dos formas:

- **Escanear el QR** del pre-check-in. El campo tiene el foco al abrir la pantalla: los lectores de QR de mano escriben el código y presionan Enter solos. Si el QR no corresponde a un pre-check-in de hoy, aparece un aviso.
- **Buscar** por nombre de la familia, apellido, teléfono o documento de un miembro (mínimo 3 caracteres). Cada resultado muestra los acudientes y los niños.

> La estación aún no usa la cámara del equipo para leer el QR; se necesita un lector de mano o escribir el código.

## Elegir a los niños

Para cada niño de la familia se ve su edad y, si tiene, la **alergia** destacada. Se puede:

- Marcar o desmarcar si entra hoy. Si la familia hizo pre-check-in, vienen marcados los niños que eligió en la app.
- Cambiar el **salón**. Viene sugerido por edad cuando *Asignar salón por edad* está activo.
- Escribir una **nota para el maestro** (hasta 500 caracteres).

Al tocar *Hacer check-in* los niños quedan *En salón*. Si *Bloquear salón lleno* está activo y el salón llegó a su cupo, la estación lo rechaza.

## Etiqueta digital

Tras el check-in la pantalla muestra:

- El **código de recogida** en grande.
- Cada niño con su salón y su alergia.

La misma información la ve el acudiente en la app. *Siguiente familia* vuelve a la búsqueda.

> La impresión de etiquetas está pendiente. Cuando se integre una impresora, esta pantalla será la que imprima la etiqueta del niño y la del acudiente.
