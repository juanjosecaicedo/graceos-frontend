# Referencia técnica

## Panel (graceos-frontend)

```
src/modules/kids-checkin/
├── api-client/kid-rooms.ts       # CrudApi de salones
├── api-client/kids-checkin.ts    # estación, salón, entrega, aprobaciones, ajustes, URL de fotos
├── components/live/              # panel en vivo
├── components/station/           # estación y etiqueta digital
├── components/rooms/             # lista y formulario de salones
├── components/room/              # vista del maestro y aviso a los padres
├── components/checkout/          # código, personas autorizadas con foto, otra persona
├── components/settings/          # ajustes por secciones
├── hooks/                        # queries (refresco cada 15 s en vivo y en salón) y mutaciones
├── types/                        # modelos, payloads, query keys
└── validations/                  # Zod: salón, estación, aviso, entrega, ajustes
```

Páginas en `src/app/[locale]/(dashboard)/kids-checkin/`. Traducciones en `src/lang/{es,en}/kids_checkin.json`. Permisos en `PERMISSIONS.KIDS_CHECKIN`.

Proxies:

| Ruta del panel | Laravel |
|---|---|
| `GET/PUT /api/kids-checkin/settings` | Ajustes por iglesia |
| `GET /api/kids-checkin/live` | Panel en vivo |
| `GET /api/kids-checkin/services` | Servicios de hoy |
| `GET /api/kids-checkin/families?q=` | Buscar familia |
| `POST /api/kids-checkin/scan` | Familia por `qr_token` |
| `POST /api/kids-checkin/checkins` | Check-in desde la estación |
| `GET/POST /api/kid-rooms` · `GET/PUT/DELETE /api/kid-rooms/{id}` | Salones |
| `GET /api/kid-rooms/{id}/roster` | Niños presentes con datos de cuidado |
| `GET /api/kid-checkins/{id}` | Niño + personas autorizadas + `require_code` |
| `POST /api/kid-checkins/{id}/alerts` · `verify-code` · `checkout` | Aviso, validar código, entregar (202 si queda pendiente) |
| `POST /api/kid-pickup-requests/{id}/decide` | Aprobar o rechazar (`decision: approve\|reject`) |
| `GET /api/kid-pickup-people/{id}/photo` | Foto privada (pasa por el proxy autenticado) |

## API (graceos-api)

- Tablas: `kid_rooms`, `kid_care_profiles`, `kid_pickup_people`, `kid_checkin_settings`, `kid_checkin_batches` (un lote por familia, servicio y día, con `pickup_code` y `qr_token`), `kid_checkins`, `kid_guardian_alerts`, `kid_pickup_requests`.
- Servicios en `app/Services/KidsCheckin/`: `FamilyKids` (acudientes y niños), `KidRoomAssigner`, `PickupCodeGenerator`, `KidsCheckinService`, `KidPickupService`, `KidGuardianAlertService`, `KidsCheckinSettingsService`, `FamilyPayloadBuilder`.
- Las alergias y notas médicas solo se incluyen en las respuestas del salón, de la estación, de la entrega y de la propia familia. El código y el QR solo se devuelven a la estación y a la familia.
- Notificaciones (FCM, extienden `BaseNotification`): `KidNeedsGuardianNotification`, `KidPickupRequestedNotification`, `KidCheckedOutNotification`.
- Fotos: disco privado `local`, en `kids/pickup-people/{family_id}/{uuid}`. Se sirven solo por endpoints autenticados.
- MCP: `POST kid-checkins/*` y `POST kid-pickup-requests/*` están marcadas como sensibles. La foto está excluida y `verify-code` se trata como lectura.

Endpoints de la app (`v1/public/member/kids`, con `X-Public-Api-Key` y `member_id` o documento; solo acudientes):

| Método y ruta | Qué hace |
|---|---|
| `GET /` · `POST /` | Familia con niños, alergias y salón sugerido; agregar niño. |
| `PUT /{child}/care` | Alergias y notas médicas. |
| `GET /services` | Servicios de hoy y si se permite pre-check-in. |
| `POST /pre-checkin` | Crear o ampliar el check-in de hoy; devuelve código y QR. |
| `GET /active` | Check-ins de hoy con estado y avisos. |
| `POST /alerts/{alert}/respond` | `response: on_my_way\|unavailable`. |
| `GET/POST /pickup-people` | Listar o agregar persona (multipart con `photo`, obligatoria). |
| `POST /pickup-people/{person}/photo` | Cambiar la foto. |
| `GET /pickup-people/{person}/photo` | Ver la foto (solo la propia familia). |
| `DELETE /pickup-people/{person}` | Quitar (no aplica a acudientes). |

Pruebas: `tests/Feature/KidsCheckinTest.php`.

## App (iumec)

- Dominio: `lib/domain/entities/kids/`, `KidsCheckinRepository` y sus casos de uso (`get_kids_family`, `add_kid`, `update_kid_care`, `get_kids_services`, `pre_checkin_kids`, `get_active_kids_checkins`, `respond_kid_alert`, `get/add/update_photo/remove` de personas autorizadas).
- Datos: `KidsCheckinRemoteDataSource` (subida multipart desde memoria) y `KidsCheckinModels`.
- Presentación: `KidsCheckinProvider`, `KidPickupPeopleProvider`, pantallas en `lib/presentation/screens/kids/` y widgets en `lib/presentation/widgets/kids/`.
- Menú: `NavigationTabIndex.kids` (*Mis niños*). Los push `kids_checkin_*` abren `KidsShellScreen`.
- Traducciones: `lib/core/l10n/translations_kids_checkin_en.dart`. Pruebas: `test/kids_checkin_test.dart`.

## Pendiente

- Impresión de etiquetas (recordatorio agendado).
- Lectura del QR con la cámara del equipo en la estación.
- Aplicar los ajustes *Mostrar foto al entregar*, *Abrir check-in (minutos antes)* y las opciones de etiquetas, que hoy solo se guardan.
