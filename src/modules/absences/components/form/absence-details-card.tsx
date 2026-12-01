"use client"

import { UseFormReturn, useWatch } from "react-hook-form"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Textarea } from "@/components/ui/textarea"
import { useTranslation } from "@/context/i18n-context"
import type { AbsenceResource } from "../../types"
import type { AbsenceFormData } from "../../validations"
import { AbsenceMedicalFields } from "./absence-medical-fields"
import { AbsencePeriodFields } from "./absence-period-fields"
import { AbsenceTypeFields } from "./absence-type-fields"

interface Props {
  form: UseFormReturn<AbsenceFormData>
  initialData?: AbsenceResource
}

export function AbsenceDetailsCard({ form, initialData }: Props) {
  const { t } = useTranslation()
  const category = useWatch({ control: form.control, name: "category" })
  const { errors } = form.formState

  return (
    <Card>
      <CardHeader className="pb-4">
        <CardTitle className="text-base font-semibold">{t("absences.form.details_section")}</CardTitle>
        <CardDescription className="text-xs">{t("absences.form.details_description")}</CardDescription>
      </CardHeader>
      <CardContent>
        <FieldGroup className="space-y-4">
          <AbsenceTypeFields form={form} />
          <AbsencePeriodFields form={form} />
          {category === "illness" && <AbsenceMedicalFields form={form} initialData={initialData} />}

          <Field data-invalid={!!errors.reason}>
            <FieldLabel htmlFor="reason">{t("absences.reason")}</FieldLabel>
            <Textarea id="reason" placeholder={t("absences.reason_placeholder")} className="resize-none h-20" {...form.register("reason")} />
            {errors.reason && <FieldError errors={[errors.reason]} />}
          </Field>

          <Field data-invalid={!!errors.notes}>
            <FieldLabel htmlFor="notes">{t("absences.notes")}</FieldLabel>
            <Textarea id="notes" placeholder={t("absences.notes_placeholder")} className="resize-none h-16" {...form.register("notes")} />
            {errors.notes && <FieldError errors={[errors.notes]} />}
          </Field>
        </FieldGroup>
      </CardContent>
    </Card>
  )
}

