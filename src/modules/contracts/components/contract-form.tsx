"use client"

import { Controller, useForm, useWatch } from "react-hook-form"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Field, FieldLabel, FieldError } from "@/components/ui/field"
import { Loader2, Plus, X } from "lucide-react"
import { useContractsMutations } from "../hooks/useContractsMutations"
import {
  ContractResource,
  ContractCreateData,
  ContractUpdateData,
  CONTRACT_TYPE_LABELS,
  CONTRACT_STATUS_LABELS,
  SALARY_TYPE_LABELS,
  ContractType,
  ContractStatus,
  SalaryType,
} from "../types"
import { useTranslation } from "@/context/i18n-context"
import ChurchComboboxField from "@/components/church-field"
import { CurrencySelectField } from "@/components/forms/CurrencySelectField"
import PriceField from "@/components/form/price-field"
import { useState } from "react"
import { Badge } from "@/components/ui/badge"

interface Props {
  parentType: "pastors" | "employees"
  parentId: string | number
  defaultChurchId?: number | null
  contract?: ContractResource
  mode: "create" | "edit"
  onSuccess?: () => void
  onCancel?: () => void
}

type ContractFormValues = ContractCreateData

export function ContractForm({
  parentType,
  parentId,
  defaultChurchId,
  contract,
  mode,
  onSuccess,
  onCancel,
}: Props) {
  const { t } = useTranslation()
  const { create, update } = useContractsMutations(parentType, parentId)
  const [newBenefit, setNewBenefit] = useState("")

  const form = useForm<ContractFormValues>({
    defaultValues:
      mode === "edit" && contract
        ? {
            church_id: contract.attributes.church_id ?? defaultChurchId ?? 0,
            contract_type: contract.attributes.contract_type,
            status: contract.attributes.status,
            start_date: contract.attributes.start_date,
            end_date: contract.attributes.end_date ?? "",
            salary: contract.attributes.salary ?? "",
            salary_currency: contract.attributes.salary_currency ?? "COP",
            salary_type: contract.attributes.salary_type ?? "monthly",
            benefits: contract.attributes.benefits ?? [],
            notes: contract.attributes.notes ?? "",
          }
        : {
            church_id: defaultChurchId ?? 0,
            contract_type: "permanent",
            status: "active",
            start_date: "",
            end_date: null,
            salary: "",
            salary_currency: "COP",
            salary_type: "monthly",
            benefits: [],
            notes: "",
          },
  })

  const watchedSalaryCurrency = useWatch({
    control: form.control,
    name: "salary_currency",
  })

  const watchedBenefits = useWatch({
    control: form.control,
    name: "benefits",
  }) || []

  const isSubmitting = create.isPending || update.isPending

  const handleAddBenefit = () => {
    if (!newBenefit.trim()) return
    const current = form.getValues("benefits") || []
    form.setValue("benefits", [...current, newBenefit.trim()])
    setNewBenefit("")
  }

  const handleRemoveBenefit = (index: number) => {
    const current = form.getValues("benefits") || []
    form.setValue("benefits", current.filter((_, i) => i !== index))
  }

  const onSubmit = async (values: ContractFormValues) => {
    try {
      if (mode === "create") {
        await create.mutateAsync(values)
      } else if (contract) {
        await update.mutateAsync({
          id: contract.id,
          ...values,
        } as ContractUpdateData)
      }
      onSuccess?.()
    } catch {
      // Errors handled in mutations
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      {/* Church Selector */}
      <Field data-invalid={!!form.formState.errors.church_id}>
        <FieldLabel htmlFor="church_id">
          {t("contracts.form.church")} <span className="text-destructive">*</span>
        </FieldLabel>
        <Controller
          name="church_id"
          control={form.control}
          rules={{ required: t("contracts.validation.church_required") }}
          render={({ field }) => (
            <ChurchComboboxField
              type="openField"
              value={field.value || null}
              placeholder={t("contracts.form.select_church")}
              className="w-full"
              onChange={(v) => field.onChange(v ?? 0)}
            />
          )}
        />
        {form.formState.errors.church_id && (
          <FieldError errors={[form.formState.errors.church_id]} />
        )}
      </Field>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Contract Type */}
        <Field data-invalid={!!form.formState.errors.contract_type}>
          <FieldLabel htmlFor="contract_type">
            {t("contracts.form.contract_type")} <span className="text-destructive">*</span>
          </FieldLabel>
          <Controller
            name="contract_type"
            control={form.control}
            rules={{ required: t("contracts.validation.type_required") }}
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id="contract_type">
                  <SelectValue placeholder={t("contracts.form.select_type")} />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(CONTRACT_TYPE_LABELS) as ContractType[]).map((type) => (
                    <SelectItem key={type} value={type}>
                      {t(CONTRACT_TYPE_LABELS[type])}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          {form.formState.errors.contract_type && (
            <FieldError errors={[form.formState.errors.contract_type]} />
          )}
        </Field>

        {/* Status */}
        <Field data-invalid={!!form.formState.errors.status}>
          <FieldLabel htmlFor="status">
            {t("contracts.form.status")} <span className="text-destructive">*</span>
          </FieldLabel>
          <Controller
            name="status"
            control={form.control}
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id="status">
                  <SelectValue placeholder={t("contracts.form.select_status")} />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(CONTRACT_STATUS_LABELS) as ContractStatus[]).map((status) => (
                    <SelectItem key={status} value={status}>
                      {t(CONTRACT_STATUS_LABELS[status])}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </Field>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Start Date */}
        <Field data-invalid={!!form.formState.errors.start_date}>
          <FieldLabel htmlFor="start_date">
            {t("contracts.form.start_date")} <span className="text-destructive">*</span>
          </FieldLabel>
          <Input
            id="start_date"
            type="date"
            {...form.register("start_date", {
              required: t("contracts.validation.start_date_required"),
            })}
          />
          {form.formState.errors.start_date && (
            <FieldError errors={[form.formState.errors.start_date]} />
          )}
        </Field>

        {/* End Date */}
        <Field data-invalid={!!form.formState.errors.end_date}>
          <FieldLabel htmlFor="end_date">{t("contracts.form.end_date")}</FieldLabel>
          <Input
            id="end_date"
            type="date"
            {...form.register("end_date")}
          />
        </Field>
      </div>

      {/* Compensation */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="sm:col-span-2">
          <PriceField
            form={form}
            name="salary"
            label={t("contracts.form.salary")}
            currency={watchedSalaryCurrency || "COP"}
          />
        </div>

        <Field>
          <FieldLabel htmlFor="salary_type">{t("contracts.form.frequency")}</FieldLabel>
          <Controller
            name="salary_type"
            control={form.control}
            render={({ field }) => (
              <Select value={field.value || "monthly"} onValueChange={field.onChange}>
                <SelectTrigger id="salary_type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(SALARY_TYPE_LABELS) as SalaryType[]).map((type) => (
                    <SelectItem key={type} value={type}>
                      {t(SALARY_TYPE_LABELS[type])}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </Field>
      </div>

      {/* Currency */}
      <CurrencySelectField
        form={form}
        name="salary_currency"
        label={t("contracts.form.currency")}
      />

      {/* Benefits */}
      <div className="space-y-2">
        <FieldLabel>{t("contracts.form.benefits")}</FieldLabel>
        <div className="flex gap-2">
          <Input
            value={newBenefit}
            onChange={(e) => setNewBenefit(e.target.value)}
            placeholder={t("contracts.form.benefits_placeholder")}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault()
                handleAddBenefit()
              }
            }}
          />
          <Button type="button" variant="outline" size="sm" onClick={handleAddBenefit}>
            <Plus className="h-4 w-4 mr-1" />
            {t("contracts.form.add_benefit")}
          </Button>
        </div>
        {watchedBenefits.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-2">
            {watchedBenefits.map((b, i) => (
              <Badge key={i} variant="secondary" className="gap-1 px-2.5 py-1">
                {b}
                <button
                  type="button"
                  onClick={() => handleRemoveBenefit(i)}
                  className="hover:text-destructive transition-colors ml-1"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
          </div>
        )}
      </div>

      {/* Notes */}
      <Field>
        <FieldLabel htmlFor="notes">{t("contracts.form.notes")}</FieldLabel>
        <Textarea
          id="notes"
          rows={3}
          {...form.register("notes")}
          placeholder={t("contracts.form.notes_placeholder")}
        />
      </Field>

      {/* Action buttons */}
      <div className="flex justify-end gap-2 pt-4">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
            {t("contracts.buttons.cancel")}
          </Button>
        )}
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {mode === "create" ? t("contracts.buttons.create") : t("contracts.buttons.save")}
        </Button>
      </div>
    </form>
  )
}
