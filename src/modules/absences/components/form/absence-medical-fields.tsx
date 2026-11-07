"use client"

import { Controller, UseFormReturn } from "react-hook-form"
import { FileText, Stethoscope } from "lucide-react"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { useTranslation } from "@/context/i18n-context"
import type { AbsenceResource } from "../../types"
import type { AbsenceFormData } from "../../validations"

interface Props {
  form: UseFormReturn<AbsenceFormData>
  initialData?: AbsenceResource
}

export function AbsenceMedicalFields({ form, initialData }: Props) {
  const { t } = useTranslation()
  const currentUrl = initialData?.attributes.certificate_url

  return (
    <div className="p-4 border rounded-lg bg-rose-500/[0.02] border-rose-500/20 space-y-4">
      <div className="flex items-center gap-2 text-rose-600 font-semibold text-xs">
        <Stethoscope className="h-4 w-4" />
        <span>{t("absences.medical_info")}</span>
      </div>

      <Field data-invalid={!!form.formState.errors.entity_name}>
        <FieldLabel htmlFor="entity_name">{t("absences.medical_entity")}</FieldLabel>
        <Input id="entity_name" placeholder={t("absences.medical_entity_placeholder")} {...form.register("entity_name")} />
        {form.formState.errors.entity_name && <FieldError errors={[form.formState.errors.entity_name]} />}
      </Field>

      <Controller
        name="certificate"
        control={form.control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor="absence-certificate-file">{t("absences.certificate_file")}</FieldLabel>
            <Input
              id="absence-certificate-file"
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              aria-invalid={fieldState.invalid}
              onChange={(e) => field.onChange(e.target.files?.[0] || null)}
              className="cursor-pointer file:text-primary file:cursor-pointer"
            />
            {currentUrl && !field.value && (
              <p className="text-xs text-muted-foreground flex items-center gap-1.5 mt-1">
                <FileText className="size-3.5 text-primary" />
                <span>
                  {t("absences.current_file")}:{" "}
                  <a href={currentUrl} target="_blank" rel="noopener noreferrer" className="text-primary underline">
                    {initialData?.attributes.certificate_name || t("absences.view_file")}
                  </a>
                </span>
              </p>
            )}
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
    </div>
  )
}

