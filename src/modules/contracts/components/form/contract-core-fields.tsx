"use client"

import { Controller, UseFormReturn } from "react-hook-form"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import ChurchComboboxField from "@/components/church-field"
import { useTranslation } from "@/context/i18n-context"
import { CONTRACT_STATUS_LABELS, CONTRACT_TYPE_LABELS, ContractStatus, ContractType } from "../../types"
import type { ContractFormValues } from "../../validations"

export function ContractCoreFields({ form }: { form: UseFormReturn<ContractFormValues> }) {
  const { t } = useTranslation()
  const { errors } = form.formState

  return (
    <>
      <Field data-invalid={!!errors.church_id}>
        <FieldLabel htmlFor="church_id">{t("contracts.form.church")} <span className="text-destructive">*</span></FieldLabel>
        <Controller
          name="church_id"
          control={form.control}
          render={({ field }) => (
            <ChurchComboboxField type="openField" value={field.value || null} placeholder={t("contracts.form.select_church")} className="w-full" onChange={(v) => field.onChange(v ?? 0)} />
          )}
        />
        {errors.church_id && <FieldError errors={[errors.church_id]} />}
      </Field>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field data-invalid={!!errors.contract_type}>
          <FieldLabel htmlFor="contract_type">{t("contracts.form.contract_type")} <span className="text-destructive">*</span></FieldLabel>
          <Controller
            name="contract_type"
            control={form.control}
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id="contract_type"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {(Object.keys(CONTRACT_TYPE_LABELS) as ContractType[]).map((type) => (
                    <SelectItem key={type} value={type}>{t(CONTRACT_TYPE_LABELS[type])}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          {errors.contract_type && <FieldError errors={[errors.contract_type]} />}
        </Field>

        <Field data-invalid={!!errors.status}>
          <FieldLabel htmlFor="status">{t("contracts.form.status")} <span className="text-destructive">*</span></FieldLabel>
          <Controller
            name="status"
            control={form.control}
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id="status"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {(Object.keys(CONTRACT_STATUS_LABELS) as ContractStatus[]).map((s) => (
                    <SelectItem key={s} value={s}>{t(CONTRACT_STATUS_LABELS[s])}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </Field>

        <Field data-invalid={!!errors.start_date}>
          <FieldLabel htmlFor="start_date">{t("contracts.form.start_date")} <span className="text-destructive">*</span></FieldLabel>
          <Input id="start_date" type="date" {...form.register("start_date")} />
          {errors.start_date && <FieldError errors={[errors.start_date]} />}
        </Field>

        <Field data-invalid={!!errors.end_date}>
          <FieldLabel htmlFor="end_date">{t("contracts.form.end_date")}</FieldLabel>
          <Input id="end_date" type="date" {...form.register("end_date")} />
          {errors.end_date && <FieldError errors={[errors.end_date]} />}
        </Field>
      </div>
    </>
  )
}
