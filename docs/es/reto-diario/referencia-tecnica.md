# Referencia técnica

Cómo está construido el módulo en el panel. Sigue las convenciones de `CLAUDE.md`: Route Handlers que hacen de proxy a Laravel, clientes `BaseApi`/`CrudApi` consumidos por TanStack Query, formularios con React Hook Form + Zod, y todos los textos en `t()`.

## Estructura

```
src/modules/daily-challenges/
├── api-client/
│   ├── daily-challenges.ts      # CrudApi de preguntas + calendar, leaderboard, summary, stats, generateWithAi
│   ├── daily-challenge-game.ts  # misiones, ligas e insignias
│   ├── group-competitions.ts    # CrudApi de competencias + publicar, imagen, postulados y preguntas
│   └── friend-challenges.ts     # retos entre amigos y sus reportes
├── components/
│   ├── calendar/  list/  form/ (+ form/passage/)  detail/   # preguntas
│   ├── ai/                      # generador con IA (drawer)
│   ├── leaderboard/  dashboard/                             # ranking y tarjeta del dashboard
│   ├── missions/  leagues/  badges/  game/                  # capas de juego
│   ├── competitions/ (+ competitions/detail/)               # competencias
│   ├── friends/                                             # retos entre amigos
│   ├── settings/                                            # Configuración › Reto diario
│   └── daily-challenges-content.tsx                         # pestañas del módulo
├── hooks/        # queries, mutations y valores por defecto de la configuración
├── types/        # modelos, payloads, respuestas y daily-challenge-keys.ts
└── validations/  # esquemas Zod de pregunta, competencia, juego, IA y amigos
```

Páginas en `src/app/[locale]/(dashboard)/daily-challenges/` (listado con pestañas, `create`, `[id]`, `[id]/edit`, `competitions/create`, `competitions/[id]`, `competitions/[id]/edit`). La sección de configuración se registra en `src/modules/settings/config/settings-section-components.tsx` con el slug `daily-challenge`, y la tarjeta del dashboard en `dashboard-content.tsx`.

## Rutas proxy y endpoints de Laravel

Todas las Route Handlers están en `src/app/api/` y reenvían a `/v1/…` de Laravel sin transformar la petición ni la respuesta.

| Route Handler (`/api/…`) | Métodos | Laravel | Permiso |
|---|---|---|---|
| `daily-challenges` | GET, POST | `daily-challenges` | view / create |
| `daily-challenges/[id]` | GET, PUT, DELETE | `daily-challenges/{id}` | view / edit / delete |
| `daily-challenges/[id]/stats` | GET | `daily-challenges/{id}/stats` | stats |
| `daily-challenges/calendar` | GET | `daily-challenges/calendar` | view |
| `daily-challenges/leaderboard` | GET | `daily-challenges/leaderboard` | stats |
| `daily-challenges/summary` | GET | `daily-challenges/summary` | stats |
| `daily-challenges/ai-generations` | POST | `daily-challenges/ai-generations` (10 por minuto) | create |
| `daily-challenges/missions`, `missions/[id]` | GET, PATCH | `daily-challenges/missions[/{id}]` | view / edit |
| `daily-challenges/leagues` | GET | `daily-challenges/leagues` | stats |
| `daily-challenges/badges`, `badges/[badge]` | GET, PATCH | `daily-challenges/badges[/{badge}]` | view / edit |
| `daily-challenges/group-competitions[/[id]]` | GET, POST, PUT, DELETE | `daily-challenges/group-competitions[/{id}]` | view / create / edit / delete |
| `…/group-competitions/[id]/publish` | POST | `…/{id}/publish` (6 por hora) | edit |
| `…/group-competitions/[id]/image` | POST, DELETE | `…/{id}/image` | edit |
| `…/group-competitions/[id]/candidates[/[candidateId]]` | GET, DELETE | `…/{id}/candidates[/{candidate}]` | view / edit |
| `…/group-competitions/[id]/questions[/[questionId]]` | GET, POST, PUT, DELETE | `…/{id}/questions[/{question}]` | view / edit / delete |
| `daily-challenges/friend-challenges` | GET | `daily-challenges/friend-challenges` | view |
| `daily-challenges/friend-challenges/[id]/approve` | POST | `…/friend-challenges/{id}/approve` | edit |
| `daily-challenges/friend-challenges/[id]/cancel` | POST | `…/friend-challenges/{id}/cancel` | edit |
| `daily-challenges/friend-challenge-reports[/[id]]` | GET, PATCH | `daily-challenges/friend-challenge-reports[/{report}]` | view / edit |
| `churches/[id]/daily-challenge` | PATCH | `churches/{id}/daily-challenge` (`daily_challenge_enabled` y/o `daily_challenge_network`) | configuración o `edit_churches` |

Otras dependencias:

- **Configuración**: `useDailyChallengeSettings` lee `/api/settings?keys=…` y guarda con `SettingApi.setMultiple`. Los valores por defecto están en `hooks/daily-challenge-defaults.ts`.
- **IA**: la generación se inicia en `ai-generations` y su progreso se consulta con `useAiGeneration` del módulo `ai`, que hace *polling* hasta que termina.

En Laravel las rutas estáticas del grupo `daily-challenges` se declaran antes del `apiResource` para que `{dailyChallenge}` no las capture.

## Query keys

Todas salen de `dailyChallengeKeys` (`types/daily-challenge-keys.ts`) y cuelgan de `["daily-challenges"]`: `lists`, `detail`, `statistics`/`stats`, `calendar`, `leaderboard`, `settings`, `summary`, `missions`, `leagues`, `badges`, `competitions` (+ `competitionList`, `competition`, `competitionCandidates`, `competitionRounds`) y `friends` (+ `friendList`, `friendReports`).

Las mutations siguen el patrón del proyecto: *optimistic update* en `onMutate`, *rollback* en `onError`, invalidación en `onSuccess` y `toast` de `@/lib/toast`.

## Tareas programadas (API)

Registradas en `routes/console.php`, en la zona horaria del sistema y por la cola Redis:

| Hora | Job | Qué hace |
|---|---|---|
| Configurable (07:00) | `SendDailyChallengeReminderJob` | Recordatorio a quien no ha respondido. |
| Configurable (19:00) | `SendDailyChallengeStreakReminderJob` | Aviso de racha en riesgo (rachas de 3 días o más). |
| 00:05 | `SettleDailyChallengeStreaksJob` | Gasta protectores o corta rachas del día anterior. |
| 00:15 | `CloseDailyChallengeLeaguesJob` | Cierra la semana de ligas: ascensos y descensos. |
| 00:25 | `UpdateDailyChallengeGroupCompetitionsJob` | Etapas, elección de representantes, avisos y cierre de competencias. |
| 00:35 | `UpdateDailyChallengeFriendChallengesJob` | Arranque, equipos cortos, cancelaciones y cierre de retos entre amigos. |

## Traducciones

Un solo namespace: `src/lang/es/daily_challenges.json` y `src/lang/en/daily_challenges.json`. La configuración usa además `settings.json`. Tras cambiar textos, ejecutar `pnpm i18n:check`.

## Comprobaciones

- `npx tsc --noEmit -p .`
- `pnpm lint`
- `pnpm i18n:check`

No hay suite de tests en el panel; los tests del dominio viven en la API (`tests/Feature/*DailyChallenge*`, `FriendChallengeTest`).
