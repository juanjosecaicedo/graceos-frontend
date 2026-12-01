"use client"

import { Controller, UseFormReturn, useWatch } from "react-hook-form"
import { Clock, Palmtree, Stethoscope } from "lucide-react"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useTranslation } from "@/context/i18n-context"
import { ABSENCE_TYPE_LABELS, AbsenceCategory, AbsenceType, CATEGORY_TYPES } from "../../types"
import type { AbsenceFormData } from "../../validations"

const CATEGORY_ICONS = [
  { value: "vacation", icon: <Palmtree className="h-4 w-4 text-amber-500" /> },
  { value: "illness", icon: <Stethoscope className="h-4 w-4 text-rose-500" /> },
  { value: "other", icon: <Clock className="h-4 w-4 text-blue-500" /> },
] as const

export function AbsenceTypeFields({ form }: { form: UseFormReturn<AbsenceFormData> }) {
  const { t } = useTranslation()
  const category = useWatch({ control: form.control, name: "category" })

  const applyType = (type: AbsenceType) => {
    form.setValue("type", type, { shouldValidate: true })
    form.setValue("is_paid", type !== "unpaid_leave", { shouldValidate: true })
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <Controller
        name="category"
        control={form.control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>{t("absences.category")} *</FieldLabel>
            <Select
              value={field.value}
              onValueChange={(v) => {
                const cat = v as AbsenceCategory
                field.onChange(cat)
                const first = CATEGORY_TYPES[cat][0]
                if (first) applyType(first)
              }}
            >
              <SelectTrigger id={field.name} aria-invalid={fieldState.invalid} className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                {CATEGORY_ICONS.map((c) => (
                  <SelectItem key={c.value} value={c.value}>
                    <div className="flex items-center gap-2">{c.icon}<span>{t(`absences.categories.${c.value}`)}</span></div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      <Controller
        name="type"
        control={form.control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>{t("absences.type")} *</FieldLabel>
            <Select value={field.value} onValueChange={(v) => applyType(v as AbsenceType)}>
              <SelectTrigger id={field.name} aria-invalid={fieldState.invalid} className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                {CATEGORY_TYPES[category]?.map((typ) => (
                  <SelectItem key={typ} value={typ}>{t(ABSENCE_TYPE_LABELS[typ] ?? typ)}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
    </div>
  )
}

