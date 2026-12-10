# Puntos, rachas y configuración

Todas las reglas del reto diario están en *Configuración › Reto diario*. Aplican a todas las iglesias; además, cada iglesia puede activar o desactivar el reto para sus miembros.

Los cambios se guardan con *Guardar* y se pueden descartar antes con *Descartar*. Los cambios de puntos aplican a las respuestas nuevas: **no recalculan** puntos ya entregados.

## Generales

| Opción | Clave | Por defecto | Qué hace |
|---|---|---|---|
| Módulo habilitado | `daily_challenge_enabled` | Sí | Muestra el reto diario en la app de los miembros. |
| Mostrar ranking a los miembros | `daily_challenge_ranking_visible` | Sí | Si está apagado, el ranking solo se ve en el panel. |
| Competir con toda la red | `daily_challenge_network_enabled` | No | Los miembros ven y compiten con miembros de otras iglesias en el ranking, las ligas y los retos entre amigos. Ver [Toda la red](#toda-la-red). |
| Recordatorios push | `daily_challenge_reminders_enabled` | Sí | Avisa a quien no ha respondido y a quien está por perder su racha. |
| Preguntas máximas por día | `daily_challenge_max_per_day` | 1 | Cuántas preguntas se pueden programar en un mismo día. |
| Recordatorio diario | `daily_challenge_reminder_time` | 07:00 | Hora del aviso a quien aún no responde. |
| Aviso de racha en riesgo | `daily_challenge_streak_reminder_time` | 19:00 | Hora del aviso a quien tiene una racha de 3 días o más y aún no responde. |
| Preguntas de días anteriores | `daily_challenge_past_mode` | `practice` | `practice`: se responden sin sumar puntos ni racha. `hidden`: la app solo muestra las de hoy. |

> Las horas de los recordatorios se leen al arrancar el programador de tareas de la API. Si se cambian, el cambio aplica cuando el programador vuelve a cargar la configuración (en el despliegue o al reiniciar el contenedor).

## Puntos

| Opción | Clave | Por defecto |
|---|---|---|
| Participar | `daily_challenge_points_participation` | 2 |
| Acierto fácil | `daily_challenge_points_easy` | 10 |
| Acierto medio | `daily_challenge_points_medium` | 15 |
| Acierto difícil | `daily_challenge_points_hard` | 20 |
| Bonus de racha | `daily_challenge_streak_bonus_points` | 10 |
| Bonus cada N días | `daily_challenge_streak_bonus_every` | 7 |

Cómo se calculan:

- **Opción múltiple**: quien responde suma los puntos de participar; si acierta, suma además los de la dificultad.
- **Completar pasaje**: participar, más puntos por cada palabra acertada (fácil 3, media 4, difícil 6) y +5 si completa el pasaje sin errores. Estos valores no se configuran.
- **Bonus de racha**: cada vez que la racha llega a un múltiplo de *N* días (7, 14, 21…), el miembro gana el bonus.
- Las respuestas de **práctica** no suman.
- Las **misiones**, los **cofres** y los **protectores sobrantes** dan puntos extra (ver más abajo).

## Racha y protectores

Interruptor `daily_challenge_freezes_enabled` (por defecto, encendido). Protege la racha de quien falla un día y celebra los hitos.

| Opción | Clave | Por defecto | Qué hace |
|---|---|---|---|
| Protectores máximos | `daily_challenge_freezes_max` | 2 | Cuántos puede guardar un miembro. |
| Gana 1 protector cada (días) | `daily_challenge_freeze_every` | 7 | Días seguidos de racha para ganar uno. 0 para no darlos por racha. |
| Puntos si ya tiene el máximo | `daily_challenge_freeze_overflow_points` | 10 | Se dan en lugar del protector. |
| Los días sin pregunta no rompen la racha | `daily_challenge_rest_days_keep_streak` | Sí | Si un día no hay pregunta publicada, la racha sigue sin gastar protectores. |
| Hitos de racha (días) | `daily_challenge_streak_milestones` | 7, 14, 30, 50, 100, 365 | En cada uno el miembro ve una celebración. |

Cada madrugada (00:05) la API revisa el día anterior: quien no respondió gasta un protector si tiene; si no, pierde la racha.

## Misiones

Interruptor `daily_challenge_missions_enabled`. El catálogo se administra en la pestaña *Misiones* ([ver](misiones-ligas-insignias.md#misiones)).

| Opción | Clave | Por defecto | Qué hace |
|---|---|---|---|
| Misiones por día | `daily_challenge_missions_daily` | 3 | Elegidas entre las activas (máximo 6). |
| Misiones por semana | `daily_challenge_missions_weekly` | 1 | 0 para no darlas. |
| Cofre al completar las del día | `daily_challenge_missions_chest_points` | 10 | Puntos extra al completar todas las misiones del día. |

## Ligas semanales

Interruptor `daily_challenge_leagues_enabled`. Con quién compite cada miembro lo decide [Toda la red](#toda-la-red). Más detalle en [Ligas](misiones-ligas-insignias.md#ligas).

| Opción | Clave | Por defecto | Qué hace |
|---|---|---|---|
| Miembros por grupo | `daily_challenge_league_group_size` | 30 | Máximo por grupo. |
| Suben | `daily_challenge_league_promote` | 7 | Primeros puestos de cada grupo que suben de división. |
| Bajan | `daily_challenge_league_demote` | 5 | Últimos puestos que bajan. |
| Divisiones | `daily_challenge_league_divisions` | Semilla, Brote, Espiga, Olivo, Cedro, Corona | Seis nombres, de la más baja a la más alta. |

## Competencias de células

Interruptor `daily_challenge_groups_enabled`. Permite crear competencias. Más detalle en [Competencias](competencias.md).

| Opción | Clave | Por defecto | Qué hace |
|---|---|---|---|
| Racha grupal desde (%) | `daily_challenge_group_quorum` | 50 | Valor inicial de cada competencia nueva. |
| Puntaje por defecto | `daily_challenge_group_scoring` | `average` | Promedio por miembro o total; se puede cambiar en cada competencia. |

## Retos entre amigos

Estas reglas se editan en la pestaña *Amigos* del módulo, no en Configuración. Ver [Retos entre amigos](retos-entre-amigos.md#reglas).

| Clave | Por defecto |
|---|---|
| `daily_challenge_friends_enabled` | Sí |
| `daily_challenge_friends_approval` | No |
| `daily_challenge_friends_max_created` | 2 |
| `daily_challenge_friends_max_joined` | 5 |
| `daily_challenge_friends_min_days` | 3 |
| `daily_challenge_friends_max_days` | 30 |
| `daily_challenge_friends_team_max` | 8 |
| `daily_challenge_friends_solo_max` | 20 (no se edita desde el panel) |
| `daily_challenge_friends_bonus` | 3 |

## Toda la red

Con **Competir con toda la red** encendido, los miembros de todas las iglesias que participan juegan juntos:

| Dónde | Red apagada | Red encendida |
|---|---|---|
| Ranking de la app | Solo su iglesia. | Un único ranking con los miembros de todas las iglesias de la red; cada fila muestra su iglesia. |
| Ligas | Grupos de su iglesia. | Grupos con miembros de toda la red. |
| Retos entre amigos | Solo pueden invitar a miembros de su iglesia. | Pueden crear retos de *toda la red* e invitar a miembros de cualquier iglesia de la red. |

Una iglesia participa en la red si tiene el reto diario activo y no se dejó fuera en [Reto diario por iglesia](#reto-diario-por-iglesia). Si queda fuera, sus miembros siguen jugando, pero solo entre ellos.

Notas:

- El cambio en las ligas aplica desde la semana siguiente: quien ya está en un grupo esta semana termina la semana ahí.
- Los retos entre amigos de toda la red que ya existen siguen su curso aunque se apague la red; no se pueden crear nuevos.
- Este interruptor reemplaza a los ajustes anteriores *Alcance* de las ligas y *Permitir retos con toda la red* de los retos entre amigos. Al actualizar, la red queda encendida solo si las ligas estaban entre todas las iglesias.
- Las competencias entre iglesias no dependen de este interruptor.

## Reto diario por iglesia

Al final de la página, una lista con buscador permite apagar el reto para una iglesia: sus miembros dejan de verlo en la app. Con la red encendida, cada iglesia tiene además el interruptor **En la red**: si se apaga, sus miembros juegan solo entre ellos y no aparecen en el ranking, las ligas ni las búsquedas de la red.

Lo puede cambiar quien edita la configuración o quien tiene `edit_churches` sobre esa iglesia.

## Insignias

Las insignias se muestran u ocultan una por una en la pestaña *Insignias*. Existe además una clave general, `daily_challenge_badges_enabled` (por defecto encendida), que hoy **no tiene interruptor en el panel**: solo se cambia por la API de configuración.

Los valores por defecto del panel están en `src/modules/daily-challenges/hooks/daily-challenge-defaults.ts` y deben coincidir con los de la API (`HasDailyChallengeConfigKeys`).
