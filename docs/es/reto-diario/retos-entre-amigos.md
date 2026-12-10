# Retos entre amigos

Retos que crean los propios **miembros** desde la app IUMEC, con las mismas preguntas del reto diario. El panel decide las reglas, puede exigir aprobación y modera nombres ofensivos. Pestaña *Amigos* de `/daily-challenges`.

## Cómo funcionan en la app

1. **Crear.** Un miembro elige nombre, portada, formato, quién puede jugar y fechas. El reto empieza como pronto al día siguiente y dura entre la duración mínima y la máxima configuradas.
2. **Invitar.** Busca a cualquier miembro de su iglesia o, si el reto es de toda la red, de cualquier iglesia de la red (solo aparece el nombre, la inicial del apellido y la iglesia; quien se ocultó del ranking no sale en la búsqueda). Las invitaciones llegan por **push y email**.
3. **Armar equipos.** Hasta el día de inicio, los invitados aceptan o rechazan. Un capitán rival que acepta nombra su equipo e invita a los suyos.
4. **Arranque automático.** El día de inicio se cierran los equipos y empieza el conteo.
5. **Jugar.** Cada día cuenta lo que cada persona suma en el reto diario. Los compañeros se pueden dar un **empujón** (push) si alguien no ha respondido.
6. **Final.** Gana el mejor puntaje. El ganador suma a la insignia *Campeón entre amigos* y quien lo creó puede pedir **revancha** con los mismos equipos.

### Formatos

| Formato | Puntaje |
|---|---|
| Equipos contra equipos | Promedio de los puntos de sus miembros + el **bono** cada día que **todos** responden. |
| Todos contra todos | Los puntos de cada persona (una minirliga). |

### Reglas automáticas

- El día antes de empezar, se avisa a los capitanes de equipos con menos de 2 personas.
- El día de inicio, las invitaciones pendientes vencen y los equipos con menos de 2 personas quedan fuera.
- Si no quedan al menos 2 equipos (o 2 jugadores), el reto se cancela y se avisa a todos.
- Si se exige aprobación y nadie la aprobó antes de la fecha de inicio, el reto se cancela.
- Si quien lo creó sale antes de empezar, el reto se cancela. Si sale un capitán, el equipo pasa a otro miembro, o se elimina si queda vacío.
- Un empujón por compañero al día.

Todo esto lo hace la API cada madrugada (00:35).

## En el panel

### Indicadores

- **Retos en curso**, separados en equipos y todos contra todos.
- **Miembros jugando** y su porcentaje sobre los miembros activos.
- **Armando equipos**, con invitaciones sin responder y retos por aprobar.
- **Empujones esta semana** y qué porcentaje terminó en respuesta.

### Retos

Tabla filtrable por estado:

| Estado | Significado |
|---|---|
| Por aprobar | Se exige aprobación y aún no se aprueba. Las invitaciones no se han enviado. |
| Armando equipos | Aprobado (o sin aprobación) y antes de la fecha de inicio. |
| En curso | Entre la fecha de inicio y la de fin. |
| Terminó | Ya tiene resultado. |
| Cancelado | No se jugará. |

Cada fila muestra portada y nombre, quién lo creó y su iglesia, formato, alcance, participantes (e invitaciones sin responder), fechas y estado (con el ganador si terminó). Con `edit_daily_challenges`:

- **Aprobar**: envía las invitaciones.
- **Cancelar**: el reto no se jugará y se avisa a los participantes. No se puede deshacer.

### Reglas

| Opción | Clave | Por defecto | Qué hace |
|---|---|---|---|
| Permitir retos entre amigos | `daily_challenge_friends_enabled` | Sí | Si se apaga, los retos en curso terminan normalmente, pero no se pueden crear nuevos. |
| Aprobar antes de enviar invitaciones | `daily_challenge_friends_approval` | No | Apagado, los retos arrancan solos. |
| Retos activos que crea cada miembro | `daily_challenge_friends_max_created` | 2 | |
| Retos en los que participa a la vez | `daily_challenge_friends_max_joined` | 5 | |
| Duración mínima (días) | `daily_challenge_friends_min_days` | 3 | |
| Duración máxima (días) | `daily_challenge_friends_max_days` | 30 | No puede ser menor que la mínima. |
| Personas por equipo (máx.) | `daily_challenge_friends_team_max` | 8 | |
| Bono por equipo completo | `daily_challenge_friends_bonus` | 3 | Puntos para el equipo cada día que responden todos. |

Los retos de toda la red dependen de [Competir con toda la red](configuracion.md#toda-la-red): solo los crean e integran miembros de iglesias que están en la red.

El máximo de jugadores en todos contra todos (`daily_challenge_friends_solo_max`, 20) no se edita desde el panel.

### Reportes

Los miembros pueden reportar el nombre de un reto o de un equipo. Cada reporte muestra el nombre, el reto y quién lo reportó. Acciones:

- **Cambiar nombre**: los participantes ven el nombre nuevo al instante.
- **Cancelar reto**: igual que cancelar desde la tabla.
- **Descartar**: el nombre se queda como está.

Al resolver un reporte se cierran también los demás reportes abiertos sobre el mismo nombre. Además, la API rechaza al crear los nombres que contienen palabras de la lista bloqueada (`config/friend_challenges.php` en la API).

## Limitaciones conocidas

- La acción *Ver* del diseño todavía no tiene una página de detalle del reto en el panel.
