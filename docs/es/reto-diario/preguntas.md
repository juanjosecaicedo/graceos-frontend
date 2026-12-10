# Preguntas

Las preguntas son el corazón del reto diario: cada día publicado tiene al menos una, y los miembros la responden desde la app.

## Calendario

Pestaña *Calendario*, la primera de `/daily-challenges`.

- Muestra el mes con sus preguntas. Cada día indica cuántas preguntas tiene y cuántas respuestas recibió.
- Los días **sin pregunta** aparecen marcados en rojo con la acción *Sin pregunta · Agregar*, que abre el formulario con esa fecha.
- En un día que todavía admite más preguntas aparece *+ Pregunta*. El máximo por día se cambia en *Configuración › Reto diario* (por defecto, 1).
- Arriba, los indicadores del mes:
  - **Días con preguntas** y cuántas preguntas hay programadas.
  - **Días sin preguntas** (o *Mes completo* si no falta ninguno).
  - **Participación promedio**, sobre los miembros activos.
  - **Acierto promedio** y el número de respuestas del mes.
- Las flechas cambian de mes y *Hoy* vuelve al mes actual.

## Lista

Pestaña *Lista*. Tabla de todas las preguntas con búsqueda y filtros por **estado** (borrador o publicado), **dificultad** y **ámbito** (global o iglesia). Los filtros, la búsqueda y la página quedan en la URL, así que se pueden compartir o recargar sin perderlos.

Columnas: fecha y orden en el día, pregunta (con la etiqueta *Completar pasaje* si es de ese tipo), ámbito, dificultad, estado y respuestas. Al tocar la pregunta se abre su detalle.

## Crear una pregunta

Botón *Nueva pregunta* (necesita `create_daily_challenges`). A la derecha se ve una **vista previa** de cómo la verá el miembro en la app.

### Programación

| Campo | Notas |
|---|---|
| Fecha | Obligatoria. |
| Orden en el día | *Automático* la pone después de las existentes. Máximo según la configuración. |
| Pregunta global | Solo usuarios del sistema. Si está apagado, hay que elegir la iglesia. |
| Iglesia | Obligatoria para preguntas de iglesia. Cada usuario solo puede elegir sus iglesias. |
| Dificultad | Fácil, media o difícil. Define los puntos (se muestran debajo del campo). |
| Publicada | Si está apagado, queda como **borrador** y los miembros no la ven. |

### Tipo de pregunta

**Opción múltiple** — el miembro elige una de cuatro opciones.

- Pregunta de 5 a 300 caracteres. Conviene escribirla clara y corta: muchos la leen desde el celular.
- Cuatro opciones (A–D) y se marca **una** correcta.
- **Explicación** (hasta 2000 caracteres): se muestra después de responder, acierte o no.
- **Cita bíblica** opcional: libro, capítulo y versículos (solo números, comas y guiones, por ejemplo `9-10`). El libro cuenta para la insignia *Explorador de la Biblia*.

**Completar pasaje** — el miembro completa las palabras ocultas de un versículo o una parábola.

- **Instrucción** opcional; si se deja vacía, la app muestra «Completa el pasaje».
- **Texto del pasaje** (hasta 2000 caracteres) y la **versión** bíblica. Usa una versión que la iglesia pueda reproducir; la Reina-Valera 1909 es de dominio público.
- **Palabras ocultas**: se tocan en el texto. *Sugerir palabras clave* elige las palabras más largas repartidas en el pasaje, evitando artículos y preposiciones. Recomendado por dificultad:

  | Dificultad | Palabras ocultas | Cómo responde el miembro |
  |---|---|---|
  | Fácil | 3 a 4 | Banco solo con las palabras correctas. |
  | Media | 4 a 6 | Banco con las correctas más las **palabras de distracción** (hasta 8). |
  | Difícil | 5 a 8 | Sin banco: cada espacio muestra la primera letra y la palabra se escribe. |

- Al corregir no importan tildes ni mayúsculas.

> La respuesta correcta, la explicación y las palabras ocultas nunca se envían a la app antes de que el miembro responda.

### Qué se bloquea cuando ya hay respuestas

Para no alterar los puntos ya entregados, cuando una pregunta tiene respuestas se bloquean:

- la opción correcta (opción múltiple);
- el tipo de pregunta;
- el texto del pasaje y las palabras ocultas.

El resto (redacción, explicación, cita, publicación) se puede seguir editando.

## Detalle de una pregunta

`/daily-challenges/{id}`. Con `view_daily_challenge_stats` muestra:

- **Respondieron**, **Participación**, **Acierto** y **Puntos entregados**. Las respuestas de práctica no cuentan.
- **Distribución de respuestas** por opción, marcando la correcta. Si muchos eligieron la misma opción incorrecta, aparece un aviso para revisar si la pregunta o la explicación son claras.
- En pasajes, el **acierto por palabra**.
- *Editar* y *Agregar otra pregunta a este día*.

## Preguntas de días anteriores

En *Configuración › Reto diario › Preguntas de días anteriores*:

- **Mostrar como práctica** (por defecto): se pueden responder, pero no suman puntos ni racha.
- **Ocultar**: la app solo muestra las preguntas de hoy.

## Limitaciones conocidas

- El panel todavía no tiene un botón para **eliminar** una pregunta, aunque la API y el cliente (`useDailyChallengesMutations().destroy`) ya lo permiten. Mientras tanto, para retirarla basta con apagar *Publicada*.
