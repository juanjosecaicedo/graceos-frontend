# Pruebas manuales del contexto de sede global

Preparación: API en `feat/church-context`, frontend en `feat/church-scope` y datos en al menos tres sedes (A, B, C).

| Tipo | Usuario |
|---|---|
| 1 | No `is_system`, con sedes A y B |
| 2 | `is_system` |
| 3 | No `is_system`, solo sede A |
| 4 | No `is_system`, sin sedes |

## Usuario 1 (A y B)

- [ ] El selector muestra "Todas", A y B; nunca C.
- [ ] Con "Todas", miembros, eventos, finanzas y dashboard muestran A + B.
- [ ] Al elegir A cambian sin recargar, y desaparece el filtro local de sede.
- [ ] Al cambiar a B no aparece ni por un instante información de A.
- [ ] Estando en el detalle o la edición de un registro, cambiar de sede lleva al listado (observar si se ve un parpadeo del registro).
- [ ] Crear miembro, gasto, evento y equipo precarga la sede activa.
- [ ] Editar un registro no cambia su sede.
- [ ] Calendario, planning, seguimiento espiritual y estadísticas financieras quedan fijados a la sede.
- [ ] Worship y Tareas con "Todas" piden elegir sede.
- [ ] Gestión de iglesias, usuarios, chat y notificaciones no cambian con la sede.
- [ ] La sede persiste al recargar, y cambiarla en una pestaña actualiza la otra.
- [ ] Editar la cookie `graceos_church` con el id de C: se descarta sola, sin datos de C.
- [ ] Pedir `/api/members?church_id=<C>` no devuelve datos de C.

## Usuario 2 (`is_system`)

- [ ] Ve todas las sedes; "Todas" no filtra.
- [ ] Con una sede elegida, listados y estadísticas se limitan a ella.
- [ ] Puede crear contenido global (reto diario, plan de lectura) quitando la sede.

## Usuario 3 (una sede)

- [ ] El selector muestra la sede fija, sin desplegable ni "Todas".
- [ ] Formularios precargados; Worship y Tareas entran directamente.

## Usuario 4 (sin sedes)

- [ ] El contenido muestra el aviso "No tienes sedes asignadas", sin errores 403.
- [ ] Perfil, chat y notificaciones siguen funcionando.

## Cambio de sesión y asignaciones

- [ ] Cerrar sesión y entrar con otro usuario: no hereda una sede ajena.
- [ ] Quitar al usuario 1 la sede activa y recargar: se descarta sola.
- [ ] El usuario 1 con `users.assign_churches` no puede asignar C a nadie, y al guardar no borra las sedes que no gestiona.
