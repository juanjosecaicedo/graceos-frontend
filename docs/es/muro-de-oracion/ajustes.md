# Ajustes del muro

Ruta: `/prayer-requests/settings` (botón *Ajustes del muro* en el listado). Los ajustes son **por iglesia** y se aplican a la iglesia seleccionada en el selector de iglesia. Verlos requiere `view_prayer_requests`; guardarlos, `moderate_prayer_requests`.

## Equipo de intercesores

| Opción | Por defecto | Efecto |
|---|---|---|
| Equipo | Ninguno | Equipo (del módulo Equipos) cuyos miembros reciben el push de peticiones urgentes. El selector carga los equipos con scroll infinito y búsqueda. |
| Avisar también a los pastores de la iglesia | Sí | Suma a los pastores con miembro vinculado de esa iglesia. |

Cada petición urgente avisa **una sola vez**, aunque se marque y desmarque varias veces.

## Renovación

| Opción | Por defecto | Rango | Efecto |
|---|---|---|---|
| Pedir renovación después de | 30 días activa | 1–365 | La app le pregunta al autor si la petición sigue vigente (push *prayer_renewal*). Cuenta desde la creación o desde la última renovación. |
| Archivar si el autor no responde en | 7 días | 1–90 | Si el autor no renueva ni responde en ese plazo, la petición se archiva sola. |

La revisión corre todos los días a las 8:00 (zona horaria del sistema).

## Mensajes de ánimo

| Opción | Por defecto | Efecto |
|---|---|---|
| Permitir mensajes de ánimo | Sí | Si se apaga, la app deja de mostrar el campo para escribirlos. |
| Revisar cada mensaje antes de publicarlo | No | Los mensajes quedan *Por revisar* hasta que un moderador los apruebe. El autor de la petición recibe el push cuando se publican. |
| Largo máximo | 280 caracteres | Entre 20 y 500. |

## Categorías visibles

Permite ocultar categorías que la iglesia no use. Las peticiones existentes con esa categoría no cambian; solo deja de ofrecerse al crear peticiones nuevas.
