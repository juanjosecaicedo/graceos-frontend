"use client"

import { UseFormReturn } from "react-hook-form"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { useTranslation } from "@/context/i18n-context"
import type { AbsenceSettingsFormValues } from "@/modules/absences/validations"

type NumericKey = Exclude<keyof AbsenceSettingsFormValues, "require_admin_approval">

interface Props {
  form: UseFormReturn<AbsenceSettingsFormValues>
  name: NumericKey
  min: number
  max: number
  hintKey: string
}

export function AbsenceSettingNumberField({ form, name, min, max, hintKey }: Props) {
  const { t } = useTranslation()
  const error = form.formState.errors[name]

  return (
    <Field data-invalid={!!error}>
      <FieldLabel htmlFor={name} className="text-xs font-semibold">
        {t(`absences.settings.${name}`)}
      </FieldLabel>
      <Input
        id={name}
        type="number"
        min={min}
        max={max}
        aria-invalid={!!error}
        {...form.register(name, { valueAsNumber: true })}
      />
      <FieldDescription className="text-[11px]">{t(hintKey)}</FieldDescription>
      {error && <FieldError errors={[error]} />}
    </Field>
  )
}

