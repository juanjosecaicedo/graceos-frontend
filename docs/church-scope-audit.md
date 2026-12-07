# Fase 0: auditoría del contexto de sede global (2026-12-07)

Las tres fugas de la tabla ya están corregidas en `graceos-api` (rama `fix/church-tenancy-leaks`). Lectura estática de `graceos-api` (rama `feat/dashboard-redesign`) y `graceos-frontend-v2` (`stagin`). No se ejecutó nada.

## Fugas que ya existen (independientes de este trabajo)

| Gravedad | Dónde | Problema |
|---|---|---|
| Crítica | `user-churches` (store, bulk, destroy) | Con `users.assign_churches` se asigna **cualquier** sede a cualquier usuario, incluido uno mismo |
| Alta | Export de asistencia, donaciones e iglesias | `baseQuery()` sin `forUser()`: exporta todas las sedes |
| Alta | News: show, update, destroy, publish, unpublish, archive | La policy solo mira el permiso |
| Alta | Communication templates: show, update, destroy | La policy solo mira el permiso |
| Decisión | Daily verses: index, show, stats, sugerencia de miembros | Sin filtro de sede; las rutas lo declaran "administración de plataforma" |

No son exhaustivas para endpoints invocables: la Fase 1 debe cubrirlas con tests.

## Módulos con sede

"Filtro" = el listado tiene filtro local de sede. "FU" = el listado usa `forUser()` (a menudo en un QueryService).

| Módulo | Endpoint | FU | `church_id` | Filtro | Cambio además del scope central |
|---|---|---|---|---|---|
| Miembros y visitantes | members | sí | sí | sí | Fijar filtro, precargar form |
| Seguimiento espiritual | members/spiritual-tracking | sí | sí | propio | Fijar filtro |
| Eventos, planning, calendario | events | sí | sí | sí | Fijar; planning y stats usan query param |
| Recaudos de eventos | event-collections y derivados | sí (override) | por evento | no | Actualizar 6 overrides |
| Asistencia | attendances | sí (override) | por miembro/culto/evento | sí | Override y export |
| Cultos y excepciones | services, service-exceptions | sí | sí | sí | Fijar |
| Ingresos, gastos, facturas, reglas | incomes, expenses, invoices | sí | sí | sí | Stats de ingresos/gastos resuelven sede aparte |
| Certificados de donación | donation-certificates | sí | sí | sí | Fijar |
| Campañas y donaciones | donation-campaigns, donations | sí (por campaña) | campaña | no | Export |
| Pastores, empleados | pastors, employees | sí | sí | sí | Contratos e historiales: solo policy |
| Ausencias | absences | sí | sí | sí | Stats ya usa `forUser` |
| Citas | appointments | sí | sí | no | Disponibles para asignar |
| Visitas pastorales, testimonios, sermones, células | pastoral-visits, testimonies, sermons, small-groups | sí | sí | sí | Fijar |
| Peticiones de oración | prayer-requests | sí | sí | no | Precargar form |
| Planes de lectura | reading-plans | no (propio, con `null`) | sí | sí | Aplicar sede activa conservando globales |
| Reto diario | daily-challenges | no (`DailyChallengeAccess`) | sí | no | Idem |
| Noticias | news | solo index | sí | no | Cerrar fuga |
| Plantillas | communication-templates | solo index | sí | sí | Cerrar fuga |
| Tareas, equipos, inventario | tasks, teams, inventories | sí | sí | sí (tareas: propio) | Fijar |
| Cursos | courses y derivados | sí | sí | no | Precargar form |
| Voluntariado | volunteer-opportunities, enrollments | sí | sí | no | Precargar form |
| Archivos | files | no | `owner_church_id` | no | Validar escritura; proxy usa `fetch`. Las carpetas son globales (no tienen columna de sede) |
| Auditoría | audit-logs | sí | sí | no | Solo scope |
| Dashboard | statistics, alerts, area-charts | `StatisticsScopeService` | query | selector | Header por defecto |
| Worship | worship/* | no (`WorshipAccess`) | sí | `useWorshipChurch` | Migrar; ya lee el header |

## Excluidos del filtro (propuesta para `CHURCH_UNSCOPED`)

`me/churches`, auth, profile, notifications, chat, roles, permissions, users, user-churches, configurations, districts, churches (gestión, árbol y responsables), daily-verses, categorías (ingreso, gasto, donación, cita), custom meta fields, backups, feedback.
Sin columna de sede, por tanto globales: **QR** y **usuarios comerciales**. Siempre sin header: `v1/public/*`.

## Problemas del diseño propuesto y ajustes

1. **Cookie obsoleta = bloqueo total.** El middleware responde 403 también a `me/churches`, así que el cliente no puede descubrir que la sede ya no vale. Ajuste: no enviar el header en las rutas excluidas y borrar la cookie en login/logout.
2. **Los excluidos no son gratis.** `Church` usa `forUser()` con `churchColumn = id`; con header, la gestión de iglesias y los selectores (`church-field`) mostrarían una sola. El backend debe ignorar la sede activa en esas rutas, no basta con el frontend.
3. **9 `scopeForUser` propios** (Attendance, TeamMember, 6 de EventCollection, y Conversation que no aplica) no heredan el cambio del trait.
4. **Las policies usan `churchIds()`.** El detalle de un registro de otra sede propia seguirá dando 200: la redirección debe compararse en el frontend.
5. **Transferencias** (historial pastoral, copiar canciones, asignar sedes) necesitan todas las sedes accesibles, no solo la activa.
6. **Dos proxies usan `fetch`** (`app/api/files`, `forward-multipart`): necesitan el header además del interceptor de Axios.

## Estrategia de caché elegida

`cancelQueries` + `resetQueries` con una lista de claves globales excluidas. Añadir `churchId` a las factorías obligaría a tocar unas 60 y un olvido mezclaría sedes. `reset` (no `invalidate`) evita ver datos de la sede anterior; el coste es perder la caché al volver. Entre pestañas hace falta `BroadcastChannel`, porque las cookies no emiten eventos.

## Puntos centrales (menos trabajo por módulo)

`data-table-toolbar.tsx` (filtro de unos 20 listados), `components/church-field.tsx` (36 usos), `church-multi-select-field.tsx` y el interceptor de `lib/api.ts`.

## Bloqueo para la Fase 1

Docker no está arrancado y no hay `php` en el host; los tests usan MySQL (`testing`). Sin `sail up` no se pueden ejecutar `artisan test` ni `pint`.
