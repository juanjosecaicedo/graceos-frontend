# Competencias

Pestaña *Competencias*. Torneos que organiza el panel para que **células de una iglesia** o **iglesias de la red** compitan con las preguntas bíblicas. Necesitan que *Competencias de células* esté activo en la configuración.

## Tipos

| Alcance | Quién compite | Quién puede crearla |
|---|---|---|
| Células | Las células de una iglesia entre sí. | Quien tenga `create_daily_challenges` sobre esa iglesia. |
| Iglesias | Iglesias completas de la red. | Solo usuarios del sistema. |

Cada una puede jugarse de dos formas:

- **Sin representantes**: cuentan los puntos del reto diario de todos los miembros de cada grupo durante las fechas de la competencia.
- **Con representantes elegidos por votación**: los miembros se postulan, su grupo vota y solo los elegidos responden las **preguntas propias de la competencia**.

## Listado

Indicadores: competencias en curso, en postulación o votación, representantes elegidos y preguntas de competencia listas (con las que faltan). La tabla se filtra por alcance y muestra nombre, alcance, etapa con su nota (*Día 3 de 10*, *Cierra el…*, *Ganó…*), representantes y líder actual. *Ver* abre el detalle.

## Crear una competencia

*Nueva competencia* abre `/daily-challenges/competitions/create`. Se guarda como **borrador**: nadie recibe aviso hasta publicarla. A la derecha se ve cómo llegará la notificación push.

**Información**

- Nombre (3 a 120 caracteres), descripción (hasta 2000) y premio opcional (hasta 255).
- Imagen promocional: 1200 × 675 px (16:9), JPG, PNG o WebP, hasta 2 MB. Va en la notificación y arriba de la competencia en la app.

**¿Quiénes compiten?**

- Células: la iglesia y las células, *todas las activas* o elegidas a mano (al menos 2). Las células creadas durante el período no se agregan solas.
- Iglesias: al menos 2 iglesias.
- Cuando ya hay postulados no se puede cambiar quiénes compiten ni los representantes.

**Representantes** (opcional)

- Puestos por grupo: de 1 a 10. Cada miembro vota por hasta ese número de postulados.
- Fechas de postulación, votación y competencia, que deben ir en ese orden.
- Reglas: cada miembro vota solo por postulados de su grupo y no puede votarse a sí mismo; si hay menos postulados que puestos, quedan elegidos sin votación; un empate lo gana quien tenga más puntos en el reto diario.

**Competencia**

- Fechas de inicio y fin.
- Con representantes: **preguntas por día** (1 a 10).
- Sin representantes: **cómo se calcula el puntaje**:
  - *Promedio por miembro*: puntos del grupo divididos entre sus miembros activos. Justo para grupos de distinto tamaño.
  - *Total de puntos*: suma de todos sus miembros. Favorece a los grupos grandes.
- **Racha grupal desde (%)**: la racha del grupo sube cada día que responde al menos ese porcentaje de sus miembros.
- **Avisar al publicar**: push con la imagen al publicar, al empezar y al terminar (y, con representantes, al abrir la votación y al elegirlos). Apagado, nadie recibe aviso, pero la competencia igual aparece en la app.

## Etapas

`Borrador → (Postulación → Votación →) Programada → En curso → Finalizada`

| Etapa | Qué pasa |
|---|---|
| Borrador | Solo se ve en el panel. *Publicar* la abre y envía el aviso; *Reenviar aviso* lo repite (máximo 6 envíos por hora). |
| Postulación | Los miembros se postulan con un mensaje opcional. |
| Votación | Cada miembro vota en su grupo. Los miembros no ven los conteos hasta el cierre. |
| Programada | Espera la fecha de inicio. |
| En curso | Se juega y se actualiza la clasificación. |
| Finalizada | Gana el primer grupo con puntos; si nadie sumó, termina sin ganador. La célula ganadora suma a la insignia *Fiel a mi célula*. |

Los cambios de etapa los hace la API cada madrugada (00:25): avisa al abrir la votación, elige a los representantes al cerrarla, avisa al empezar y cierra las que ya terminaron.

## Detalle

`/daily-challenges/competitions/{id}`: cabecera con las etapas y sus fechas, *Editar*, *Publicar* o *Reenviar aviso*, y tres pestañas:

- **Postulados y votos** (con representantes): por grupo, postulados, votantes, votos y puestos; cada postulado con su mensaje, votos, puntos del reto y estado (*Postulado*, *Entraría*, *Elegido*, *No elegido*, *Retirado*). *Quitar* retira una postulación inapropiada y anula sus votos; quienes votaron por esa persona pueden volver a votar.
- **Preguntas** (con representantes): una ronda por día con las preguntas que faltan. Se agregan a mano (opción múltiple o completar pasaje) o con *Completar con IA*. Solo las ven los representantes.
- **Clasificación**: posición, grupo, líder, miembros, cuántos respondieron hoy, racha grupal y puntaje. Con representantes, el puntaje es el promedio de los representantes de cada grupo, así un grupo con un puesto vacío no queda en desventaja.

Eliminar una competencia borra también su tabla de grupos; los puntos de los miembros no cambian.
