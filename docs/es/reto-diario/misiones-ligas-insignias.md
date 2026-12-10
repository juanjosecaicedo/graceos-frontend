# Misiones, ligas e insignias

Tres capas de juego que se suman a las preguntas del día. Cada una se puede apagar en *Configuración › Reto diario* ([ver](configuracion.md)).

## Misiones

Pestaña *Misiones*. Objetivos diarios y semanales con recompensa. Cada miembro recibe misiones elegidas entre las **activas**: por defecto 3 diarias y 1 semanal. Al completar todas las del día abre un **cofre** con puntos extra.

Indicadores: misiones completadas hoy (de las asignadas), cofres abiertos hoy y misiones activas.

Catálogo inicial:

| Misión | Frecuencia | Meta | Recompensa |
|---|---|---|---|
| Responde *n* preguntas | Diaria | 3 | +5 |
| Acierta *n* preguntas | Diaria | 2 | +5 |
| Acierta *n* seguidas | Diaria | 2 | +5 |
| Responde antes de las *h* (la meta es la hora límite) | Diaria | 9 | +5 |
| Acierta todas las de hoy | Diaria | 1 | +10 |
| Practica *n* preguntas anteriores | Diaria | 3 | +5 |
| Completa *n* pasajes | Diaria | 1 | +5 |
| Completa un pasaje sin errores | Diaria | 1 | +10 |
| Responde *n* días esta semana | Semanal | 5 | +30 y 1 protector |
| Acierta *n* preguntas esta semana | Semanal | 15 | +30 |

Con `edit_daily_challenges` se cambia en la tabla la **meta**, los **puntos de recompensa** y si la misión está **activa**. La columna *Completada (30 días)* muestra qué porcentaje de las veces que se asignó se cumplió: sirve para ajustar metas demasiado fáciles o difíciles.

Los cambios de meta o recompensa aplican a las misiones del día siguiente.

## Ligas

Pestaña *Ligas* (necesita `view_daily_challenge_stats`). Cada semana, de lunes a domingo, los miembros compiten en grupos de su misma **división**. Entran a su liga con la primera respuesta de la semana.

- Seis divisiones, por defecto *Semilla, Brote, Espiga, Olivo, Cedro, Corona*.
- Al cerrar la semana, los primeros de cada grupo **suben** de división (por defecto 7) y los últimos **bajan** (por defecto 5).
- Con [Competir con toda la red](configuracion.md#toda-la-red) apagado, los grupos son de una sola iglesia; encendido, mezclan miembros de las iglesias de la red. Las iglesias que quedaron fuera de la red mantienen sus propios grupos.

En la pestaña:

- Navegación por semanas.
- Indicadores: miembros en ligas, grupos activos, cuántos subieron y bajaron la semana pasada, y puntos promedio por miembro.
- Barras con los miembros por división.
- Tabla de grupos: división, iglesia, miembros, quién va primero y puntos de la semana.

## Insignias

Pestaña *Insignias*. Los miembros las ganan por niveles (I, II, III…). Cada tarjeta muestra los niveles, cuántos miembros tienen cada nivel y un interruptor para mostrarla u ocultarla en la app. Si se oculta, quienes ya la tienen conservan su nivel.

| Insignia | Qué mide | Niveles |
|---|---|---|
| Constante | Días seguidos de racha | 7, 30, 100, 365 |
| Sabio | Respuestas correctas | 25, 100, 250, 500 |
| Día perfecto | Días con todas correctas | 5, 25, 100 |
| Explorador de la Biblia | Libros distintos acertados | 10, 20, 40, 66 |
| Madrugador | Días respondidos antes de las 7:00 | 5, 20, 50 |
| Misionero | Misiones completadas | 10, 50, 200 |
| Ascenso | División más alta alcanzada | 2, 3, 4, 5, 6 |
| Campeón de liga | Veces 1.º en su grupo de liga | 1, 5, 20 |
| Fiel a mi célula | Competencias ganadas con su célula | 1, 3, 10 |
| Memorizador | Pasajes completados sin errores | 5, 25, 100 |
| Campeón entre amigos | Retos entre amigos ganados | 1, 3, 10 |

Si las insignias están desactivadas en general (`daily_challenge_badges_enabled`), un aviso lo indica y los miembros no las ven.
