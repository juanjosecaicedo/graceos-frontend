"use client"

import { Controller, UseFormReturn } from "react-hook-form"
import { Briefcase, UserCheck } from "lucide-react"
import ChurchComboboxField from "@/components/church-field"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useTranslation } from "@/context/i18n-context"
import type { AbsenceFormData } from "../../validations"
import { AbsencePersonSelect } from "./absence-person-select"

interface Props {
  form: UseFormReturn<AbsenceFormData>
  showChurch: boolean
  showPerson: boolean
}

export function AbsenceAdminBeneficiaryCard({ form, showChurch, showPerson }: Props) {
  const { t } = useTranslation()
  if (!showChurch && !showPerson) return null

  const resetPerson = () => {
    if (!showPerson) return
    form.setValue("absentable_id", 0)
    form.clearErrors("absentable_id")
  }

  return (
    <Card>
      <CardHeader className="pb-4">
        <CardTitle className="text-base font-semibold">{t("absences.form.beneficiary_section")}</CardTitle>
        <CardDescription className="text-xs">{t("absences.form.beneficiary_description")}</CardDescription>
      </CardHeader>
      <CardContent>
        <FieldGroup className="space-y-4">
          {showChurch && (
            <Controller
              name="church_id"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>{t("absences.church")} *</FieldLabel>
                  <ChurchComboboxField
                    type="openField"
                    value={field.value || null}
                    onChange={(val) => { field.onChange(Number(val ?? 0)); resetPerson() }}
                    placeholder={t("absences.form.select_church")}
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
          )}

          {showPerson && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Controller
                name="absentable_type"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name}>{t("absences.beneficiary_type")} *</FieldLabel>
                    <Select value={field.value} onValueChange={(v) => { field.onChange(v); resetPerson() }}>
                      <SelectTrigger id={field.name} aria-invalid={fieldState.invalid} className="w-full"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="employee"><div className="flex items-center gap-2"><Briefcase className="h-4 w-4 text-primary" /><span>{t("absences.employee")}</span></div></SelectItem>
                        <SelectItem value="pastor"><div className="flex items-center gap-2"><UserCheck className="h-4 w-4 text-primary" /><span>{t("absences.pastor")}</span></div></SelectItem>
                      </SelectContent>
                    </Select>
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />
              <AbsencePersonSelect form={form} />
            </div>
          )}
        </FieldGroup>
      </CardContent>
    </Card>
  )
}

