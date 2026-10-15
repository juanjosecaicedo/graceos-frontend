---
name: modal-to-page-crud
description: >
  Skill obligatorio para migrar módulos de Next.js de un enfoque "Modal-Based CRUD" a
  "Page-Based CRUD" (páginas dedicadas para crear y editar). Úsalo siempre que el usuario
  mencione: migrar un modal a página, refactorizar CRUD con modales, convertir modal de
  creación/edición a página dedicada, "page-based CRUD", "quiero que crear y editar sean
  páginas", o cuando pida generar las rutas /create y /[id]/edit para un módulo.
  También aplica cuando el usuario pida el formulario reutilizable de un módulo separado
  de sus páginas de ruta.
---

# Modal → Page-Based CRUD

Actúa como un experto en Next.js (App Router), TypeScript y arquitectura de software limpia.

---

## Paso 1 — Recopilar las variables del módulo

Antes de generar cualquier código, confirma con el usuario estos 6 valores.
Si el usuario ya los proporcionó en su mensaje, úsalos directamente sin preguntar.

| Variable | Descripción | Ejemplo |
|---|---|---|
| `MODULE_NAME` | Nombre del módulo en kebab-case | `communication-templates` |
| `ENTITY_NAME` | Nombre de la entidad en PascalCase | `Template` |
| `ROUTE_SEGMENT` | Segmento de URL en kebab-case | `communication-templates` |
| `FORM_COMPONENT` | Nombre del componente de formulario | `TemplateForm` |
| `CREATE_ROUTE_SLUG` | Slug de la ruta de creación | `create` |
| `EDIT_ROUTE_SLUG` | Slug de la ruta de edición | `edit` |

> En la mayoría de los casos `MODULE_NAME` y `ROUTE_SEGMENT` son idénticos.
> `ENTITY_NAME` suele ser la versión PascalCase singular del módulo.
> **`CREATE_ROUTE_SLUG` y `EDIT_ROUTE_SLUG` van siempre en inglés (`create` / `edit`)**,
> aunque el resto de la UI esté en español. No uses `crear`/`editar` como nombre de
> carpeta aunque algún módulo antiguo del repo los use — es un resto de una convención
> anterior, no el estándar a seguir para módulos nuevos.

---

## Paso 2 — Estructura de archivos a generar

Sustituye las variables y presenta esta estructura antes de generar el código:

```
src/modules/{MODULE_NAME}/
└── components/
    └── {FORM_COMPONENT}.tsx          ← NUEVO: formulario reutilizable

src/app/[locale]/(dashboard)/{ROUTE_SEGMENT}/
├── page.tsx                          ← listado (ajustes: eliminar modal, agregar Links)
├── {CREATE_ROUTE_SLUG}/
│   └── page.tsx                      ← página de creación
└── [id]/
    └── {EDIT_ROUTE_SLUG}/
        └── page.tsx                  ← página de edición
```

---

## Paso 3 — Convenciones obligatorias del proyecto

Aplica **siempre** estas reglas en todo el código generado:

1. **Axios centralizado** — importar solo desde `src/lib/api.ts`, nunca `axios` directo.
2. **snake_case universal** — interfaces TypeScript, estado del formulario (`useState`), datos enviados y renderizados.
3. **Estructura JSON:API** — los datos de la API llegan como `{ data: { id, type, attributes } }`. Acceder siempre vía `.attributes`.
4. **Sin validación Zod** — ni en API routes ni en el frontend. Laravel valida y devuelve errores ya formateados.
5. **Errores sin modificar** — los mensajes de error del backend se muestran tal como llegan.
6. **i18n obligatorio** — ningún string visible al usuario va hardcodeado en JSX. Usar `useTranslations("{MODULE_NAME_SNAKE}")` y definir las claves en `en.json` y `es.json`.

---

## Paso 4 — Código a generar

### A. `{FORM_COMPONENT}.tsx` — Formulario reutilizable

Requisitos:
- Prop `mode: "create" | "edit"`
- Prop `initial_data?: {ENTITY_NAME}Attributes` (snake_case, opcional)
- Estado interno del formulario en snake_case
- `mode === "create"` → llama al hook/función de creación del `api-client/`
- `mode === "edit"` → llama al hook/función de actualización del `api-client/`
- Tras envío exitoso → `router.push("/{ROUTE_SEGMENT}")` + invalidar caché con `router.refresh()`
- Errores del backend mostrados sin reformatear

```tsx
// Estructura base del componente
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslation } from "@/context/i18n-context"
// import { useCreate{ENTITY_NAME}, useUpdate{ENTITY_NAME} } from "../hooks";
// import type { {ENTITY_NAME}Attributes } from "../types";

interface {FORM_COMPONENT}Props {
  mode: "create" | "edit";
  initial_data?: {ENTITY_NAME}Attributes;
  id?: string; // requerido cuando mode === "edit"
}

export function {FORM_COMPONENT}({ mode, initial_data, id }: {FORM_COMPONENT}Props) {
  const router = useRouter();
  const t = useTranslations("{MODULE_NAME_SNAKE}");

  // Estado en snake_case — campos definidos según {ENTITY_NAME}Attributes
  const [form_data, set_form_data] = useState({
    // ...campos del módulo en snake_case
    ...initial_data,
  });

  const [error, set_error] = useState<string | null>(null);
  const [is_loading, set_is_loading] = useState(false);

  const handle_submit = async (e: React.FormEvent) => {
    e.preventDefault();
    set_is_loading(true);
    set_error(null);

    try {
      if (mode === "create") {
        // await createFn(form_data);
      } else {
        // await updateFn(id!, form_data);
      }
      router.push("/{ROUTE_SEGMENT}");
      router.refresh();
    } catch (err: unknown) {
      // Pasar el error de Laravel sin modificar
      const message = (err as { response?: { data?: { message?: string } } })
        ?.response?.data?.message ?? t("error");
      set_error(message);
    } finally {
      set_is_loading(false);
    }
  };

  return (
    <form onSubmit={handle_submit}>
      {error && <p className="text-red-500">{error}</p>}
      {/* campos del formulario */}
      <button type="submit" disabled={is_loading}>
        {is_loading ? t("saving") : mode === "create" ? t("create") : t("save")}
      </button>
    </form>
  );
}
```

---

### B. `{CREATE_ROUTE_SLUG}/page.tsx` — Página de creación

Requisitos:
- Componente mínimo (puede ser Server Component)
- Solo renderiza `<{FORM_COMPONENT} mode="create" />`
- Incluye título de página con `useTranslations`

```tsx
import { useTranslation } from "@/context/i18n-context"
import { {FORM_COMPONENT} } from "@/modules/{MODULE_NAME}/components/{FORM_COMPONENT}";

export default function Create{ENTITY_NAME}Page() {
  const t = useTranslations("{MODULE_NAME_SNAKE}");

  return (
    <div>
      <h1>{t("create_title")}</h1>
      <{FORM_COMPONENT} mode="create" />
    </div>
  );
}
```

---

### C. `[id]/{EDIT_ROUTE_SLUG}/page.tsx` — Página de edición

Requisitos:
- Obtiene `id` de los params
- Carga los datos del recurso desde la API (fetch en Server Component o hook en Client)
- Renderiza `<{FORM_COMPONENT} mode="edit" initial_data={data} id={id} />`
- Maneja estado de carga y 404

```tsx
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import api from "@/lib/api";
import { {FORM_COMPONENT} } from "@/modules/{MODULE_NAME}/components/{FORM_COMPONENT}";
// import type { {ENTITY_NAME}Resource } from "@/modules/{MODULE_NAME}/types";

interface PageProps {
  params: { id: string; locale: string };
}

export default async function Edit{ENTITY_NAME}Page({ params }: PageProps) {
  const t = await getTranslations("{MODULE_NAME_SNAKE}");

  try {
    const { data: response } = await api.get<{ data: {ENTITY_NAME}Resource }>(
      "/{ROUTE_SEGMENT}/{params.id}"
    );
    const item = response.data;

    return (
      <div>
        <h1>{t("edit_title")}</h1>
        <{FORM_COMPONENT}
          mode="edit"
          id={item.id}
          initial_data={item.attributes}
        />
      </div>
    );
  } catch {
    notFound();
  }
}
```

---

### D. `page.tsx` — Ajustes al listado

Solo muestra **las partes que cambian**. El resto del listado se mantiene igual.

Cambios:
- Eliminar el import del modal y su estado (`isOpen`, `setIsOpen`)
- Reemplazar `<button onClick={() => setIsOpen(true)}>` por `<Link href="/{ROUTE_SEGMENT}/{CREATE_ROUTE_SLUG}">`
- Reemplazar `<button onClick={() => openEditModal(row.id)}>` por `<Link href="/{ROUTE_SEGMENT}/${row.id}/{EDIT_ROUTE_SLUG}">`
- Eliminar el componente del modal del JSX

```tsx
// ANTES
<button onClick={() => setIsOpen(true)}>{t("create")}</button>
<button onClick={() => openEditModal(row.id)}>{t("edit")}</button>

// DESPUÉS
import Link from "next/link";
<Link href="/{ROUTE_SEGMENT}/{CREATE_ROUTE_SLUG}">{t("create")}</Link>
<Link href={`/{ROUTE_SEGMENT}/${row.id}/{EDIT_ROUTE_SLUG}`}>{t("edit")}</Link>
```

---

## Paso 5 — Claves i18n a agregar

Siempre que generes este refactor, incluye las claves nuevas que hay que agregar a `en.json` y `es.json` para el módulo. Ejemplo:

```json
// en.json — claves nuevas en "{MODULE_NAME_SNAKE}"
{
  "create_title": "Create {ENTITY_NAME}",
  "edit_title":   "Edit {ENTITY_NAME}",
  "saving":       "Saving...",
  "save":         "Save changes",
  "error":        "An error occurred. Please try again."
}

// es.json — mismas claves en español
{
  "create_title": "Crear {ENTITY_NAME_ES}",
  "edit_title":   "Editar {ENTITY_NAME_ES}",
  "saving":       "Guardando...",
  "save":         "Guardar cambios",
  "error":        "Ocurrió un error. Por favor intenta de nuevo."
}
```

---

## Paso 6 — Checklist final antes de entregar

- [ ] ¿Las 6 variables del módulo están sustituidas en todos los archivos?
- [ ] ¿El estado del formulario usa snake_case en todos sus campos?
- [ ] ¿Se usa `src/lib/api.ts` y no `axios` directo?
- [ ] ¿Los datos de la API se acceden vía `.attributes`?
- [ ] ¿No hay validación Zod en ningún archivo?
- [ ] ¿Los errores del backend se pasan sin modificar?
- [ ] ¿El listado ya no importa ni renderiza ningún modal?
- [ ] ¿Los strings visibles usan `useTranslations` / `getTranslations`?
- [ ] ¿Se agregaron las claves nuevas a `en.json` y `es.json`?
