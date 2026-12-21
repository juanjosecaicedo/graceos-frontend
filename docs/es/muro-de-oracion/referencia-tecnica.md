# Referencia técnica

## Panel (graceos-frontend)

```
src/modules/prayer-requests/
├── api-client/prayer-requests.ts   # CrudApi: listado, detalle, crear, editar, eliminar, moderar, responder
├── api-client/prayer-wall.ts       # ajustes, estadísticas, actividad y moderación de mensajes de ánimo
├── components/                     # tabla, filtros, detalle, tarjeta del muro, pestañas de actividad
├── components/settings/            # formulario de ajustes por secciones
├── hooks/                          # queries, mutaciones (optimistic + toast) y filtros en URL
├── types/                          # modelos, payloads, query keys
└── validations/                    # Zod: petición, respuesta y ajustes
```

Páginas en `src/app/[locale]/(dashboard)/prayer-requests/`. Traducciones en `src/lang/{es,en}/prayer_requests.json`.

Proxies (`src/app/api/prayer-requests/**`):

| Ruta del panel | Laravel |
|---|---|
| `GET/POST /api/prayer-requests` | `GET/POST /prayer-requests` |
| `GET/PUT/DELETE /api/prayer-requests/{id}` | `/prayer-requests/{id}` |
| `POST /api/prayer-requests/{id}/moderate` | `/prayer-requests/{id}/moderate` |
| `POST /api/prayer-requests/{id}/answer` | `/prayer-requests/{id}/answer` |
| `GET /api/prayer-requests/{id}/encouragements` · `updates` · `prayers` | Actividad paginada |
| `POST /api/prayer-encouragements/{id}/moderate` | Aprobar, ocultar o mostrar un mensaje |
| `GET/PUT /api/prayer-requests/settings` | Ajustes por iglesia (`church_id`) |
| `GET /api/prayer-requests/statistics` | Tarjetas de resumen |

## API (graceos-api)

- Modelos: `PrayerRequest`, `PrayerRequestUpdate`, `PrayerEncouragement`, `PrayerWallSetting`. Enums `PrayerRequestCategory` y `PrayerEncouragementStatus`.
- Servicios en `app/Services/PrayerWall/`: `UrgentPrayerNotifier`, `PrayerRenewalService`, `PrayerEncouragementService`, `PrayerRequestAnswerer`, `PrayerTestimonyPublisher`, `PrayerWallSettingsService`, `PrayerWallAccess`.
- Configuración del sistema `prayer_wall_cross_church_enabled` (trait `HasPrayerWallConfigKeys`, por defecto `false`). `PrayerWallAccess::scopeWall()` y `canSee()` la aplican al muro, *Orar ahora*, detalle, orar y ánimo; `GET /settings` la devuelve como `cross_church`. En el panel: `src/modules/settings/components/prayer-wall-settings-tab.tsx`.
- Tarea programada: `CheckPrayerRequestRenewalsJob`, diaria a las 08:00 (`routes/console.php`). Primero archiva las que no respondieron a tiempo y luego pide las renovaciones nuevas.
- Notificaciones (extienden `BaseNotification`, canal FCM): `UrgentPrayerRequestNotification`, `PrayerEncouragementReceivedNotification`, `PrayerRenewalRequestedNotification`, más la existente `PrayerReceivedNotification`.

Endpoints de la app (`v1/public/member/prayer-requests`, con `X-Public-Api-Key` y `member_id` o documento):

| Método y ruta | Qué hace |
|---|---|
| `GET /` · `POST /` | Muro de la iglesia y crear petición. |
| `GET /settings` | Categorías visibles y reglas de ánimo. |
| `GET /pray-queue` | Cola de *Orar ahora*. |
| `GET /{id}` | Detalle. |
| `POST /{id}/pray` | Marcar que está orando. |
| `GET/POST /{id}/updates` | Actualizaciones del autor. |
| `GET/POST /{id}/encouragements` | Mensajes de ánimo. |
| `POST /{id}/renew` · `/archive` | Respuesta a la renovación. |
| `PATCH /{id}/answer` | Marcar como respondida (con testimonio opcional). |

Pruebas: `tests/Feature/PrayerWallV2Test.php`.

## App (iumec)

Capas `domain/`, `data/` y `presentation/` del muro (`prayer_wall_*`), pantallas de *Orar ahora*, detalle, mensajes de ánimo, actualizaciones, renovación y testimonio. Los push `prayer_*` abren el muro (`NotificationNavigationService`). Traducciones en `lib/core/l10n/translations_prayer_wall_en.dart`. Pruebas en `test/prayer_wall_test.dart`.
