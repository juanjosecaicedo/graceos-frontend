# Módulo de Pastores — Documentación para Frontend

## Contexto general

El módulo de Pastores es una extensión del módulo de Miembros. Cada registro de pastor está vinculado 1-a-1 con un **Member** existente que tenga `is_pastor = true`. El frontend debe tratar los tres recursos de este módulo como entidades propias con sus propias vistas, aunque siempre mostrando el nombre y datos personales del miembro vinculado.

**Relación entre entidades:**

```
Member (is_pastor = true)
  └── Pastor  ─── PastorContract  (1 pastor → N contratos)
                └── PastorChurchHistory  (1 pastor → N entradas de historial)
```

---

## Autenticación

Todas las peticiones requieren el header:

```
Authorization: Bearer {token}
Content-Type: application/json
Accept: application/json
```

---

## Base URL

```
/api/v1
```

---

## Valores de Enum

Usar exactamente estos strings en los campos de selección:

### `pastoral_role`
| Valor | Etiqueta |
|---|---|
| `senior_pastor` | Pastor Principal |
| `associate_pastor` | Pastor Asociado |
| `assistant_pastor` | Pastor Auxiliar |
| `youth_pastor` | Pastor de Jóvenes |
| `worship_pastor` | Pastor de Alabanza |
| `children_pastor` | Pastor de Niños |
| `executive_pastor` | Pastor Ejecutivo |
| `missions_pastor` | Pastor de Misiones |

### `status` (Pastor)
| Valor | Etiqueta |
|---|---|
| `active` | Activo |
| `inactive` | Inactivo |
| `retired` | Retirado |
| `suspended` | Suspendido |
| `on_leave` | En Licencia |

### `contract_type`
| Valor | Etiqueta |
|---|---|
| `permanent` | Permanente |
| `temporary` | Temporal |
| `part_time` | Medio Tiempo |
| `volunteer` | Voluntario |

### `status` (Contrato)
| Valor | Etiqueta |
|---|---|
| `active` | Activo |
| `expired` | Vencido |
| `terminated` | Terminado |
| `pending` | Pendiente |

### `salary_type`
| Valor | Etiqueta |
|---|---|
| `monthly` | Mensual |
| `weekly` | Semanal |
| `biweekly` | Quincenal |
| `annual` | Anual |

---

## Recurso 1: Pastores

### GET `/pastors` — Listar pastores

**Query params opcionales:**

| Param | Tipo | Descripción |
|---|---|---|
| `page` | integer | Número de página (default: 1) |
| `per_page` | integer | Registros por página, máx 100 (default: 15) |
| `church_id` | integer | Filtrar por iglesia |
| `status` | string | Filtrar por estado (enum `status` de Pastor) |
| `pastoral_role` | string | Filtrar por rol pastoral |
| `search` | string | Búsqueda por nombre, apellido o email del miembro vinculado |
| `sort_by` | string | `created_at` \| `updated_at` \| `ordination_date` |
| `sort_order` | string | `asc` \| `desc` |

**Respuesta 200:**

```json
{
  "data": [
    {
      "id": "1",
      "type": "pastors",
      "attributes": {
        "member_id": 5,
        "pastoral_role": "senior_pastor",
        "status": "active",
        "ordination_date": "2015-03-20",
        "ordination_church": "Primera Iglesia Bautista",
        "credential_number": "CRED-2015-001",
        "credential_expiry_date": "2027-03-20",
        "bio": "Pastor con 15 años de experiencia...",
        "notes": null,
        "church_id": 1,
        "member": {
          "id": "5",
          "type": "members",
          "attributes": {
            "first_name": "Carlos",
            "last_name": "Gómez",
            "full_name": "Carlos Gómez",
            "email": "carlos@example.com",
            "phone": "+573001234567",
            "is_pastor": true,
            ...
          }
        },
        "church": {
          "id": "1",
          "type": "churches",
          "attributes": {
            "name": "Iglesia Central",
            "address": "Calle 10 #20-30",
            "email": "central@iglesia.com"
          }
        },
        "active_contract": { ... },
        "created_at": "hace 2 días",
        "updated_at": "2026-06-18 10:00:00"
      }
    }
  ],
  "meta": {
    "total_pastors": 12,
    "active_pastors": 10,
    "current_page": 1,
    "last_page": 1,
    "per_page": 15,
    "total": 12
  }
}
```

---

### POST `/pastors` — Crear pastor

> **Prerequisito:** el miembro vinculado debe existir y tener `is_pastor = true`. Un miembro no puede tener más de un perfil de pastor.

**Body:**

```json
{
  "member_id": 5,
  "church_id": 1,
  "pastoral_role": "senior_pastor",
  "status": "active",
  "ordination_date": "2015-03-20",
  "ordination_church": "Primera Iglesia Bautista",
  "credential_number": "CRED-2015-001",
  "credential_expiry_date": "2027-03-20",
  "bio": "Texto libre sobre el pastor...",
  "notes": "Notas internas opcionales"
}
```

**Campos requeridos:** `member_id`, `church_id`, `pastoral_role`
**Campos opcionales:** todos los demás

**Respuesta 201:**

```json
{
  "message": "Pastor creado exitosamente.",
  "pastor": { ...mismo formato que un item del listado... }
}
```

**Errores comunes:**
- `422` con `member_id: "Este miembro ya tiene un perfil de pastor."` — el miembro ya fue registrado como pastor.
- `422` con `member_id: "El miembro seleccionado no existe."` — ID inválido.

---

### GET `/pastors/{id}` — Ver pastor

Retorna el pastor con `member`, `church`, `active_contract` y `church_histories` cargados.

```json
{
  "id": "1",
  "type": "pastors",
  "attributes": {
    ...todos los campos...,
    "active_contract": { ...contrato activo o null... },
    "church_histories": [ ...lista de historial... ]
  }
}
```

---

### PATCH `/pastors/{id}` — Actualizar pastor

Solo enviar los campos que cambien (todos son opcionales en update):

```json
{
  "pastoral_role": "associate_pastor",
  "status": "on_leave",
  "credential_expiry_date": "2028-03-20",
  "bio": "Texto actualizado"
}
```

**Respuesta 200:**

```json
{
  "message": "Pastor actualizado exitosamente.",
  "pastor": { ... }
}
```

---

### DELETE `/pastors/{id}` — Eliminar pastor

Elimina el perfil pastoral. **El registro de Member no se borra.**

**Respuesta 200:**

```json
{
  "message": "Pastor eliminado exitosamente."
}
```

---

## Recurso 2: Contratos

Los contratos se crean siempre asociados a un pastor. El listado usa rutas anidadas; el detalle, actualización y eliminación usan rutas shallow (directas).

### GET `/pastors/{pastorId}/contracts` — Listar contratos de un pastor

Retorna contratos ordenados por `start_date` descendente (el más reciente primero).

**Query params:** `per_page`, `page`

**Respuesta 200:**

```json
{
  "data": [
    {
      "id": "3",
      "type": "pastor-contracts",
      "attributes": {
        "pastor_id": 1,
        "contract_type": "permanent",
        "status": "active",
        "start_date": "2024-01-01",
        "end_date": "2025-12-31",
        "salary": "3000000.00",
        "salary_currency": "COP",
        "salary_type": "monthly",
        "benefits": ["health_insurance", "housing_allowance"],
        "notes": null,
        "church_id": 1,
        "church": { "id": "1", "type": "churches", "attributes": { "name": "Iglesia Central" } },
        "created_at": "hace 5 meses",
        "updated_at": "2026-01-01 00:00:00"
      }
    }
  ],
  "meta": { "current_page": 1, ... }
}
```

---

### POST `/pastors/{pastorId}/contracts` — Crear contrato

**Body:**

```json
{
  "pastor_id": 1,
  "church_id": 1,
  "contract_type": "permanent",
  "status": "active",
  "start_date": "2024-01-01",
  "end_date": "2025-12-31",
  "salary": 3000000,
  "salary_currency": "COP",
  "salary_type": "monthly",
  "benefits": ["health_insurance", "housing_allowance"],
  "notes": "Contrato inicial"
}
```

**Campos requeridos:** `pastor_id`, `church_id`, `contract_type`, `start_date`
**`end_date`:** nullable. Si es null, el contrato es indefinido.
**`benefits`:** array de strings libres.
**`status`:** si se omite, por defecto `active`.

**Respuesta 201:**

```json
{
  "message": "Contrato creado exitosamente.",
  "contract": { ... }
}
```

---

### GET `/pastor-contracts/{id}` — Ver contrato

Retorna el contrato con `church` y `pastor.member` cargados.

---

### PATCH `/pastor-contracts/{id}` — Actualizar contrato

Solo los campos que cambien. Útil para marcar como `expired` o `terminated`, o actualizar salario:

```json
{
  "status": "terminated",
  "end_date": "2025-06-30",
  "notes": "Terminado por mutuo acuerdo"
}
```

**Respuesta 200:**

```json
{
  "message": "Contrato actualizado exitosamente.",
  "contract": { ... }
}
```

---

### DELETE `/pastor-contracts/{id}` — Eliminar contrato

**Respuesta 200:**

```json
{
  "message": "Contrato eliminado exitosamente."
}
```

---

## Recurso 3: Historial de Iglesias

Registra cada iglesia donde el pastor ha servido. Solo puede haber **una entrada con `is_current = true`** por pastor. Al crear o actualizar una entrada con `is_current: true`, el backend desmarca automáticamente las demás.

### GET `/pastors/{pastorId}/church-histories` — Listar historial

Ordenado por `start_date` descendente.

**Respuesta 200:**

```json
{
  "data": [
    {
      "id": "2",
      "type": "pastor-church-histories",
      "attributes": {
        "pastor_id": 1,
        "church_id": 1,
        "church_name": "Iglesia Central",
        "church_location": "Bogotá, Colombia",
        "role": "Pastor Principal",
        "start_date": "2022-03-01",
        "end_date": null,
        "is_current": true,
        "reason_for_leaving": null,
        "notes": null,
        "church": { ... },
        "created_at": "hace 4 años",
        "updated_at": "2022-03-01 00:00:00"
      }
    },
    {
      "id": "1",
      "type": "pastor-church-histories",
      "attributes": {
        "pastor_id": 1,
        "church_id": null,
        "church_name": "Primera Iglesia Bautista",
        "church_location": "Medellín, Colombia",
        "role": "Pastor Asociado",
        "start_date": "2015-06-01",
        "end_date": "2022-02-28",
        "is_current": false,
        "reason_for_leaving": "Llamado a nueva iglesia",
        "notes": null,
        ...
      }
    }
  ]
}
```

---

### POST `/pastors/{pastorId}/church-histories` — Agregar entrada

**Body:**

```json
{
  "pastor_id": 1,
  "church_id": 1,
  "church_name": "Iglesia Central",
  "church_location": "Bogotá, Colombia",
  "role": "Pastor Principal",
  "start_date": "2022-03-01",
  "end_date": null,
  "is_current": true,
  "reason_for_leaving": null,
  "notes": null
}
```

**Campos requeridos:** `pastor_id`, `church_name`, `role`, `start_date`
**`church_id`:** nullable. Usar el ID de la iglesia si pertenece al sistema; dejar en null si es una iglesia externa.
**`is_current`:** al enviarlo como `true`, el backend desmarca automáticamente otras entradas actuales del mismo pastor.

**Respuesta 201:**

```json
{
  "message": "Historial de iglesia creado exitosamente.",
  "church_history": { ... }
}
```

---

### GET `/pastor-church-histories/{id}` — Ver entrada

---

### PATCH `/pastor-church-histories/{id}` — Actualizar entrada

```json
{
  "end_date": "2022-02-28",
  "is_current": false,
  "reason_for_leaving": "Llamado a nueva iglesia"
}
```

---

### DELETE `/pastor-church-histories/{id}` — Eliminar entrada

---

## Reglas de negocio importantes para el UI

1. **Crear pastor:** antes de mostrar el formulario de creación de pastor, el usuario debe haber marcado al miembro como `is_pastor = true` desde el módulo de miembros. El selector de `member_id` debe filtrar solo miembros con `is_pastor = true` que aún no tengan un perfil de pastor.

2. **Contrato activo:** el listado de pastores y el detalle retornan `active_contract` directamente. No es necesario navegar a la lista de contratos para mostrarlo en la vista de detalle.

3. **Historial de iglesia actual:** `is_current = true` indica la iglesia donde sirve actualmente. Solo puede haber uno por pastor. El formulario de nueva entrada debe permitir marcarla como actual, advirtiendo que se desmarcará la entrada previa.

4. **`end_date` en contratos:** si es `null`, el contrato es abierto (sin fecha de fin definida). La UI debe mostrar "Indefinido" en ese caso.

5. **`church_id` en historial:** es opcional y distingue entre una iglesia registrada en el sistema (ID válido) y una iglesia externa (campo solo de texto). Si `church_id` tiene valor, la iglesia está en el sistema y puede enlazarse. Si es `null`, solo se muestra `church_name` como texto.

6. **Alerta de credencial vencida:** si `credential_expiry_date` es pasada o está dentro de los próximos 30 días, mostrar una alerta visual en el detalle del pastor.

7. **Alertas de contrato:** el sistema envía automáticamente un correo al `app_email` configurado el día 1 de cada mes con contratos que vencen en los próximos 30 días. El frontend puede complementar esto mostrando visualmente un badge de alerta en contratos cuyo `end_date` sea <= hoy + 30 días y `status = active`.

---

## Vistas sugeridas

| Vista | Ruta sugerida |
|---|---|
| Listado de pastores | `/pastores` |
| Detalle del pastor | `/pastores/{id}` |
| Crear pastor | `/pastores/crear` |
| Editar pastor | `/pastores/{id}/editar` |
| Contratos del pastor | `/pastores/{id}/contratos` |
| Crear contrato | `/pastores/{id}/contratos/nuevo` |
| Historial de iglesias | `/pastores/{id}/historial` |
| Agregar historial | `/pastores/{id}/historial/nuevo` |

---

## Flujo de pantallas sugerido

```
Listado de Pastores
  ├── [+ Crear Pastor] → Formulario: seleccionar miembro (is_pastor=true) + datos pastorales
  └── [Ver] → Detalle del Pastor
        ├── Tab "Perfil"       → datos generales + botón editar
        ├── Tab "Contratos"    → lista de contratos + botón nuevo contrato
        └── Tab "Historial"    → timeline de iglesias + botón agregar
```

---

## Ejemplo: Flujo completo de creación de un pastor

1. Marcar al miembro como `is_pastor = true` en el módulo de miembros (`PATCH /members/{id}`)
2. Ir al módulo de pastores → Crear
3. Seleccionar el miembro en un dropdown (`GET /members?is_visitor=false&search=...`)
4. Completar rol, datos de ordenación, credenciales, bio
5. `POST /pastors` → se crea el perfil
6. Agregar contrato inicial: `POST /pastors/{id}/contracts`
7. Agregar iglesia actual: `POST /pastors/{id}/church-histories` con `is_current: true`
