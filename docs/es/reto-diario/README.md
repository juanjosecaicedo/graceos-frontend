# Reto diario

El reto diario es un juego de preguntas bíblicas para los miembros. Cada día la iglesia publica una o más preguntas; los miembros las responden desde la app IUMEC, suman puntos, mantienen una racha y compiten en ligas, competencias y retos con sus amigos.

En el panel web la iglesia programa las preguntas, define las reglas del juego y sigue la participación.

## Contenido

| Documento | De qué trata |
|---|---|
| [Preguntas](preguntas.md) | Calendario, lista, crear y editar preguntas (opción múltiple y completar pasaje), detalle y estadísticas de cada pregunta. |
| [Generar con IA](generar-con-ia.md) | Proponer preguntas a partir de un tema y revisarlas antes de guardarlas. |
| [Puntos, rachas y configuración](configuracion.md) | Todas las opciones de *Configuración › Reto diario*, sus valores por defecto y cómo se calculan los puntos. |
| [Ranking y panel de inicio](ranking-y-dashboard.md) | Ranking de la iglesia y la tarjeta del reto diario en el dashboard. |
| [Misiones, ligas e insignias](misiones-ligas-insignias.md) | Los objetivos diarios y semanales, las ligas semanales por división y las insignias por niveles. |
| [Competencias](competencias.md) | Competencias entre células o entre iglesias, con o sin representantes elegidos por votación. |
| [Retos entre amigos](retos-entre-amigos.md) | Retos que crean los propios miembros, y cómo el panel los aprueba, cancela y modera. |
| [Referencia técnica](referencia-tecnica.md) | Estructura del módulo, rutas, permisos, tareas programadas y traducciones. |

## Dónde está en el panel

| Pantalla | Ruta | Qué se hace |
|---|---|---|
| Reto diario | `/daily-challenges` | Pestañas *Calendario*, *Lista*, *Ranking*, *Misiones*, *Ligas*, *Insignias*, *Competencias* y *Amigos*. La pestaña activa se guarda en la URL (`?tab=…`). |
| Nueva pregunta | `/daily-challenges/create` | Formulario de pregunta. Acepta `?date=AAAA-MM-DD` para precargar el día. |
| Detalle de pregunta | `/daily-challenges/{id}` | Resultados y distribución de respuestas. |
| Editar pregunta | `/daily-challenges/{id}/edit` | Mismo formulario que crear. |
| Nueva competencia | `/daily-challenges/competitions/create` | Formulario de competencia. |
| Detalle de competencia | `/daily-challenges/competitions/{id}` | Etapas, postulados, preguntas y clasificación. |
| Editar competencia | `/daily-challenges/competitions/{id}/edit` | Mismo formulario que crear. |
| Configuración | *Configuración › Reto diario* | Reglas generales, puntos, rachas, misiones, ligas, competencias y el interruptor por iglesia. |
| Dashboard | `/dashboard` | Tarjeta con la participación de hoy, rachas y líderes. |

## Permisos

| Permiso | Constante | Qué permite |
|---|---|---|
| `view_daily_challenges` | `PERMISSIONS.DAILY_CHALLENGES.VIEW` | Entrar al módulo y ver preguntas, misiones, insignias, competencias y retos entre amigos. |
| `create_daily_challenges` | `PERMISSIONS.DAILY_CHALLENGES.CREATE` | Crear preguntas y competencias, y usar el generador con IA. |
| `edit_daily_challenges` | `PERMISSIONS.DAILY_CHALLENGES.EDIT` | Editar preguntas y competencias; cambiar misiones e insignias; publicar competencias; quitar postulados; aprobar, cancelar y moderar retos entre amigos. |
| `delete_daily_challenges` | `PERMISSIONS.DAILY_CHALLENGES.DELETE` | Eliminar preguntas, competencias y preguntas de competencia. |
| `view_daily_challenge_stats` | `PERMISSIONS.DAILY_CHALLENGES.STATS` | Ver las pestañas *Ranking* y *Ligas*, las estadísticas de cada pregunta y la tarjeta del dashboard. |

Además:

- **Usuarios del sistema** (`is_system`) ven todas las iglesias, pueden crear preguntas **globales** (para todas las iglesias) y competencias **entre iglesias**.
- Los demás usuarios solo ven y crean contenido de sus propias iglesias; al crear una pregunta, la iglesia es obligatoria.
- La configuración general la cambia quien tiene acceso a *Configuración*. El interruptor de una iglesia también lo puede cambiar quien tiene `edit_churches` sobre esa iglesia.

## Glosario

- **Pregunta del día**: pregunta publicada para una fecha. Puede haber varias en el mismo día (*Orden en el día*), hasta el máximo configurado.
- **Global / Iglesia**: una pregunta global la ven todas las iglesias; una de iglesia, solo los miembros de esa iglesia.
- **Práctica**: responder preguntas de días anteriores. No suma puntos ni racha.
- **Racha**: días seguidos respondiendo. Se protege con **protectores** y se celebra en los **hitos**.
- **Liga**: grupo semanal de miembros de una misma división que compite de lunes a domingo.
- **Competencia**: torneo entre células o iglesias organizado por el panel.
- **Reto entre amigos**: torneo que crea un miembro desde la app, por equipos o todos contra todos.
