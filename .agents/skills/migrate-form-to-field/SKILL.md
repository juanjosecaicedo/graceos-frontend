---
name: migrate-form-to-field
description: >
  Skill obligatorio para migrar formularios del patrón legado `@/components/ui/form`
  (`Form`, `FormField`, `FormItem`, `FormLabel`, `FormControl`, `FormDescription`, `FormMessage`)
  hacia el estándar moderno de shadcn `@/components/ui/field`
  (`FieldGroup`, `Field`, `FieldLabel`, `FieldDescription`, `FieldError`, `FieldContent`, `FieldSet`, `FieldLegend`)
  utilizando `Controller` de `react-hook-form` y validación con Zod. Úsalo siempre que el usuario mencione:
  migrar un formulario a field, eliminar `@/components/ui/form`, reemplazar FormControl/FormItem,
  adaptar inputs o selectores al nuevo sistema de Field, o corregir imports rotos de `form.tsx`.
---

# Migración de `@/components/ui/form` a `@/components/ui/field`

Guía estándar de referencia para migrar componentes de formulario en este repositorio desde el enfoque obsoleto `form.tsx` hacia el nuevo sistema headless y semántico `field.tsx` con React Hook Form.

---

## 1. ¿Por qué se migra de `form.tsx` a `field.tsx`?

1. **`@/components/ui/form` está descontinuado / eliminado**: Se basaba en `<Slot.Root>` de Radix UI y múltiples contextos anidados (`FormFieldContext`, `FormItemContext`), lo cual generaba sobrecarga de render y acoplaba rígidamente cada input.
2. **`@/components/ui/field` es más limpio, accesible y componible**: Usa atributos de accesibilidad estándar del navegador (`data-invalid`, `aria-invalid`, `htmlFor`, `id`) y el componente nativo `<Controller />` de React Hook Form sin envoltorios invisibles obligatorios.
3. **Desaparición de `<FormControl>`**: Ya no se requiere un wrapper sobre los inputs; los controles se colocan directamente en el árbol de componentes.

---

## 2. Tabla de Equivalencias Rápidas

| Patrón Legado (`@/components/ui/form`) | Nuevo Patrón Moderno (`@/components/ui/field` + `react-hook-form`) |
| :--- | :--- |
| `import { Form, FormField, ... } from "@/components/ui/form"` | `import { Field, FieldLabel, FieldError, FieldGroup, FieldDescription, FieldContent } from "@/components/ui/field"` + `import { Controller } from "react-hook-form"` |
| `<Form {...form}><form ...>` | `<form ...>` *(Se elimina `<Form>`, el form de HTML va directo)* |
| `<FormField control={form.control} name="x" render={({ field }) => ...} />` | `<Controller control={form.control} name="x" render={({ field, fieldState }) => ...} />` |
| `<FormItem>` | `<Field data-invalid={fieldState.invalid} orientation="vertical">` |
| `<FormLabel>` | `<FieldLabel htmlFor={field.name}>` |
| `<FormControl><Input {...field} /></FormControl>` | `<Input id={field.name} aria-invalid={fieldState.invalid} {...field} />` *(**Sin FormControl**)* |
| `<FormDescription>` | `<FieldDescription>` |
| `<FormMessage />` | `{fieldState.invalid && <FieldError errors={[fieldState.error]} />}` |
| `<div>` contenedor de inputs | `<FieldGroup>` |
| Checkbox / Switch horizontal | `<Field orientation="horizontal">` + `<FieldContent>` |

---

## 3. Reglas Críticas de Migración

1. **NUNCA importes `@/components/ui/form`**: No existe en el proyecto.
2. **NUNCA uses `<FieldContent>` para envolver inputs**: `<FieldContent>` es exclusivamente un contenedor flexbox para agrupar etiquetas (`<FieldLabel>` / `<FieldTitle>`) y descripciones (`<FieldDescription>`) en campos horizontales (checkbox, switch, radio).
3. **El trigger de Popovers o Selects va directo**: En selectores (`SelectTrigger`, `PopoverTrigger asChild`), pasa directamente el componente o botón sin envolver en `FormControl` ni en `FieldContent`.
4. **Vincular accesibilidad manualmente**:
   - `<Field data-invalid={fieldState.invalid}>`
   - `<FieldLabel htmlFor={field.name}>`
   - El control interactivo lleva `id={field.name}` y `aria-invalid={fieldState.invalid}`.
5. **Formato de `FieldError`**:
   - `FieldError` recibe la prop `errors={[fieldState.error]}` o contenido hijo directo `<FieldError>{fieldState.error?.message}</FieldError>`.
   - Renderízalo condicionalmente: `{fieldState.invalid && <FieldError errors={[fieldState.error]} />}`.
6. **snake_case universal**: Mantén siempre las convenciones del repositorio para los nombres de campos enviados a la API Laravel (`church_id`, `published_at`, `is_active`, etc.).
7. **i18n con `useTranslation`**: Continúa utilizando el hook `{ t } = useTranslation()` de `@/context/i18n-context` para todas las etiquetas y mensajes.

---

## 4. Patrones de Código por Tipo de Input

### A. Input de Texto / Contraseña

```tsx
<Controller
  name="title"
  control={form.control}
  render={({ field, fieldState }) => (
    <Field data-invalid={fieldState.invalid}>
      <FieldLabel htmlFor={field.name}>
        {t("news.form.title_label")}
      </FieldLabel>
      <Input
        {...field}
        id={field.name}
        aria-invalid={fieldState.invalid}
        placeholder={t("news.form.title_placeholder")}
      />
      <FieldDescription>
        {t("news.form.title_description")}
      </FieldDescription>
      {fieldState.invalid && (
        <FieldError errors={[fieldState.error]} />
      )}
    </Field>
  )}
/>
```

### B. Textarea

```tsx
<Controller
  name="description"
  control={form.control}
  render={({ field, fieldState }) => (
    <Field data-invalid={fieldState.invalid}>
      <FieldLabel htmlFor={field.name}>
        {t("news.form.description_label")}
      </FieldLabel>
      <Textarea
        {...field}
        id={field.name}
        aria-invalid={fieldState.invalid}
        placeholder={t("news.form.description_placeholder")}
        rows={4}
      />
      {fieldState.invalid && (
        <FieldError errors={[fieldState.error]} />
      )}
    </Field>
  )}
/>
```

### C. Select

> **Importante**: Conecta `field.value` y `field.onChange` en `<Select>`, y añade `aria-invalid` al `<SelectTrigger id={field.name}>`.

```tsx
<Controller
  name="category"
  control={form.control}
  render={({ field, fieldState }) => (
    <Field data-invalid={fieldState.invalid}>
      <FieldLabel htmlFor={field.name}>
        {t("news.form.category_label")}
      </FieldLabel>
      <Select value={field.value ?? ""} onValueChange={field.onChange}>
        <SelectTrigger id={field.name} aria-invalid={fieldState.invalid}>
          <SelectValue placeholder={t("news.form.category_placeholder")} />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="announcement">{t("news.categories.announcement")}</SelectItem>
          <SelectItem value="event">{t("news.categories.event")}</SelectItem>
          <SelectItem value="campaign">{t("news.categories.campaign")}</SelectItem>
        </SelectContent>
      </Select>
      {fieldState.invalid && (
        <FieldError errors={[fieldState.error]} />
      )}
    </Field>
  )}
/>
```

### D. Checkbox o Switch Individual (Horizontal)

> Usa `orientation="horizontal"` en el `<Field>`, y coloca la etiqueta y descripción dentro de `<FieldContent>`.

```tsx
<Controller
  name="is_active"
  control={form.control}
  render={({ field, fieldState }) => (
    <Field orientation="horizontal" data-invalid={fieldState.invalid}>
      <Checkbox
        id={field.name}
        checked={!!field.value}
        onCheckedChange={field.onChange}
        aria-invalid={fieldState.invalid}
      />
      <FieldContent>
        <FieldLabel htmlFor={field.name}>
          {t("common.active_label")}
        </FieldLabel>
        <FieldDescription>
          {t("common.active_description")}
        </FieldDescription>
      </FieldContent>
      {fieldState.invalid && (
        <FieldError errors={[fieldState.error]} />
      )}
    </Field>
  )}
/>
```

### E. Grupo de Checkboxes / Radios (Colección)

> Usa `<FieldSet>`, `<FieldLegend>` y `<FieldGroup data-slot="checkbox-group">`.

```tsx
<FieldSet>
  <FieldLegend variant="label">{t("notifications.channels_title")}</FieldLegend>
  <FieldDescription>{t("notifications.channels_description")}</FieldDescription>
  
  <FieldGroup data-slot="checkbox-group">
    <Controller
      name="notify_email"
      control={form.control}
      render={({ field, fieldState }) => (
        <Field orientation="horizontal" data-invalid={fieldState.invalid}>
          <Checkbox
            id={field.name}
            checked={!!field.value}
            onCheckedChange={field.onChange}
          />
          <FieldLabel htmlFor={field.name} className="font-normal">
            {t("notifications.email")}
          </FieldLabel>
        </Field>
      )}
    />

    <Controller
      name="notify_push"
      control={form.control}
      render={({ field, fieldState }) => (
        <Field orientation="horizontal" data-invalid={fieldState.invalid}>
          <Checkbox
            id={field.name}
            checked={!!field.value}
            onCheckedChange={field.onChange}
          />
          <FieldLabel htmlFor={field.name} className="font-normal">
            {t("notifications.push")}
          </FieldLabel>
        </Field>
      )}
    />
  </FieldGroup>
</FieldSet>
```

### F. Selectores Personalizados / Combobox (ej. `ChurchComboboxField`, `MemberComboboxField`)

> Para selectores de entidad con Popover/Command, usa `type="openField"` o conecta directamente `value` y `onChange`.

```tsx
<Controller
  name="church_id"
  control={form.control}
  render={({ field, fieldState }) => (
    <Field data-invalid={fieldState.invalid}>
      <FieldLabel htmlFor={field.name}>
        {t("common.church_label")}
      </FieldLabel>
      <ChurchComboboxField
        type="openField"
        value={field.value ?? undefined}
        onChange={field.onChange}
        placeholder={t("common.select_church")}
      />
      {fieldState.invalid && (
        <FieldError errors={[fieldState.error]} />
      )}
    </Field>
  )}
/>
```

---

## 5. Ejemplo Completo Antes y Después

### ❌ ANTES (Código con `@/components/ui/form` obsoleto)

```tsx
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

export function LegacyForm() {
  const form = useForm<FormData>({ ... })

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nombre</FormLabel>
              <FormControl>
                <Input placeholder="Ingresa el nombre" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit">Guardar</Button>
      </form>
    </Form>
  )
}
```

### ✅ DESPUÉS (Migrado a `@/components/ui/field` moderno)

```tsx
import { Controller, useForm } from "react-hook-form"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

export function ModernForm() {
  const form = useForm<FormData>({ ... })

  return (
    <form onSubmit={form.handleSubmit(onSubmit)}>
      <FieldGroup>
        <Controller
          name="name"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>Nombre</FieldLabel>
              <Input
                {...field}
                id={field.name}
                aria-invalid={fieldState.invalid}
                placeholder="Ingresa el nombre"
              />
              {fieldState.invalid && (
                <FieldError errors={[fieldState.error]} />
              )}
            </Field>
          )}
        />
      </FieldGroup>

      <div className="mt-6 flex justify-end gap-3">
        <Button type="submit">Guardar</Button>
      </div>
    </form>
  )
}
```

---

## 6. Ejemplo Oficial Completo de shadcn (`BugReportForm`)

Ejemplo extraído directamente de la documentación de [shadcn/ui Forms](https://ui.shadcn.com/docs/forms/react-hook-form) que muestra cómo estructurar un formulario completo dentro de un `<Card>`, con `<FieldGroup>`, `<Controller>`, `<Input>`, `<InputGroupTextarea>`, `<FieldDescription>`, `<FieldError>` y botones en el `<CardFooter>` usando `<Field orientation="horizontal">`:

```tsx
"use client"

import * as React from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm } from "react-hook-form"
import { toast } from "sonner"
import * as z from "zod"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupText,
  InputGroupTextarea,
} from "@/components/ui/input-group"

const formSchema = z.object({
  title: z
    .string()
    .min(5, "Bug title must be at least 5 characters.")
    .max(32, "Bug title must be at most 32 characters."),
  description: z
    .string()
    .min(20, "Description must be at least 20 characters.")
    .max(100, "Description must be at most 100 characters."),
})

export function BugReportForm() {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      description: "",
    },
  })

  function onSubmit(data: z.infer<typeof formSchema>) {
    toast("You submitted the following values:", {
      description: (
        <pre className="mt-2 w-[320px] overflow-x-auto rounded-md bg-code p-4 text-code-foreground">
          <code>{JSON.stringify(data, null, 2)}</code>
        </pre>
      ),
      position: "bottom-right",
      classNames: {
        content: "flex flex-col gap-2",
      },
      style: {
        "--border-radius": "calc(var(--radius)  + 4px)",
      } as React.CSSProperties,
    })
  }

  return (
    <Card className="w-full sm:max-w-md">
      <CardHeader>
        <CardTitle>Bug Report</CardTitle>
        <CardDescription>
          Help us improve by reporting bugs you encounter.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form id="form-rhf-demo" onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup>
            <Controller
              name="title"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="form-rhf-demo-title">
                    Bug Title
                  </FieldLabel>
                  <Input
                    {...field}
                    id="form-rhf-demo-title"
                    aria-invalid={fieldState.invalid}
                    placeholder="Login button not working on mobile"
                    autoComplete="off"
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <Controller
              name="description"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="form-rhf-demo-description">
                    Description
                  </FieldLabel>
                  <InputGroup>
                    <InputGroupTextarea
                      {...field}
                      id="form-rhf-demo-description"
                      placeholder="I'm having an issue with the login button on mobile."
                      rows={6}
                      className="min-h-24 resize-none"
                      aria-invalid={fieldState.invalid}
                    />
                    <InputGroupAddon align="block-end">
                      <InputGroupText className="tabular-nums">
                        {field.value.length}/100 characters
                      </InputGroupText>
                    </InputGroupAddon>
                  </InputGroup>
                  <FieldDescription>
                    Include steps to reproduce, expected behavior, and what
                    actually happened.
                  </FieldDescription>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </FieldGroup>
        </form>
      </CardContent>
      <CardFooter>
        <Field orientation="horizontal">
          <Button type="button" variant="outline" onClick={() => form.reset()}>
            Reset
          </Button>
          <Button type="submit" form="form-rhf-demo">
            Submit
          </Button>
        </Field>
      </CardFooter>
    </Card>
  )
}
```

---

## 7. Lista de Verificación Posterior a la Migración

- [ ] Se eliminaron todos los imports de `@/components/ui/form`.
- [ ] Se eliminó la etiqueta `<Form {...form}>` alrededor del `<form>`.
- [ ] Todos los campos usan `<Controller />` importado de `react-hook-form`.
- [ ] No queda ningún `<FormControl>` en el archivo.
- [ ] Los `<Input>`, `<SelectTrigger>`, etc. tienen `id={field.name}` y `aria-invalid={fieldState.invalid}`.
- [ ] Los mensajes de error usan `{fieldState.invalid && <FieldError errors={[fieldState.error]} />}`.
- [ ] Se ejecuta `pnpm tsc --noEmit` para verificar que no queden errores de tipos.

