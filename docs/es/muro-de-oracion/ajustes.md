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

## Peticiones de otras iglesias (configuración del sistema)

Esta opción no está en los ajustes del muro, sino en **Configuración › Muro de oración** (`/settings/prayer-wall`), porque afecta a todas las iglesias a la vez. Cambiarla requiere acceso a *Configuración*.

| Opción | Por defecto | Efecto |
|---|---|---|
| Mostrar peticiones de otras iglesias | No | El muro de la app, *Orar ahora*, el detalle, *Estoy orando* y los mensajes de ánimo incluyen las peticiones **públicas y anónimas** de todas las iglesias. La app indica de qué iglesia es cada una. |

Reglas que no cambian aunque esté activa:

- Las peticiones *Solo equipo pastoral* nunca salen de su iglesia.
- Las anónimas siguen sin mostrar el nombre del autor.
- Los avisos de urgencia van solo a los intercesores y pastores de la iglesia de la petición.
- Los mensajes de ánimo siguen las reglas de la iglesia de la petición (si se permiten, si se revisan y su largo máximo).
- El panel sigue mostrando a cada usuario solo las peticiones de sus iglesias.

Al desactivarla, cada miembro vuelve a ver solo su iglesia; no se borra nada.
