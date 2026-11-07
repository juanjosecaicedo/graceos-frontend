"use client"

import { Controller, UseFormReturn, useWatch } from "react-hook-form"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useTranslation } from "@/context/i18n-context"
import { useEmployees } from "@/modules/employees/hooks/useEmployeesQueries"
import { usePastors } from "@/modules/pastors/hooks/usePastorsQueries"
import { PASTORAL_ROLE_LABELS, PastoralRole } from "@/modules/pastors/types"
import type { AbsenceFormData } from "../../validations"

type MemberData = { full_name?: string; first_name?: string; last_name?: string } | undefined

const nameOf = (m: MemberData) => m?.full_name || `${m?.first_name ?? ""} ${m?.last_name ?? ""}`.trim()

export function AbsencePersonSelect({ form }: { form: UseFormReturn<AbsenceFormData> }) {
  const { t } = useTranslation()
  const [churchId, absentableType] = useWatch({ control: form.control, name: ["church_id", "absentable_type"] })
  const enabled = !!churchId

  const { data: employees } = useEmployees({ church_id: churchId, per_page: 100 }, { enabled: enabled && absentableType === "employee" })
  const { data: pastors } = usePastors({ church_id: churchId, per_page: 100 }, { enabled: enabled && absentableType === "pastor" })

  const options =
    absentableType === "employee"
      ? (employees?.data ?? []).map((e) => ({ id: e.id, label: `${nameOf(e.attributes.member?.data)} (${e.attributes.position})` }))
      : (pastors?.data ?? []).map((p) => {
          const role = p.attributes.pastoral_role as PastoralRole
          return { id: p.id, label: `${nameOf(p.attributes.member?.data)} (${PASTORAL_ROLE_LABELS[role] ? t(PASTORAL_ROLE_LABELS[role]) : role})` }
        })

  return (
    <Controller
      name="absentable_id"
      control={form.control}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={field.name}>
            {absentableType === "employee" ? t("absences.select_employee") : t("absences.select_pastor")} *
          </FieldLabel>
          <Select value={field.value ? String(field.value) : ""} onValueChange={(v) => field.onChange(Number(v))} disabled={!enabled}>
            <SelectTrigger id={field.name} aria-invalid={fieldState.invalid} className="w-full">
              <SelectValue placeholder={t("absences.select_person")} />
            </SelectTrigger>
            <SelectContent>
              {options.map((o) => (
                <SelectItem key={o.id} value={String(o.id)}>{o.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  )
}

