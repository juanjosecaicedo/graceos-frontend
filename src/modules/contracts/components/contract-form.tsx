"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import { Textarea } from "@/components/ui/textarea"
import { useTranslation } from "@/context/i18n-context"
import { useContractsMutations } from "../hooks/useContractsMutations"
import { ContractCreateData, ContractResource, ContractUpdateData } from "../types"
import { ContractFormValues, getContractSchema } from "../validations"
import { ContractCoreFields } from "./form/contract-core-fields"
import { ContractCompensationFields } from "./form/contract-compensation-fields"
import { ContractBenefitsField } from "./form/contract-benefits-field"

interface Props {
  parentType: "pastors" | "employees"
  parentId: string | number
  defaultChurchId?: number | null
  contract?: ContractResource
  mode: "create" | "edit"
  onSuccess?: () => void
  onCancel?: () => void
}

export function ContractForm({ parentType, parentId, defaultChurchId, contract, mode, onSuccess, onCancel }: Props) {
  const { t } = useTranslation()
  const { create, update } = useContractsMutations(parentType, parentId)
  const a = contract?.attributes

  const form = useForm<ContractFormValues>({
    resolver: zodResolver(getContractSchema(t)),
    defaultValues: {
      church_id: a?.church_id ?? defaultChurchId ?? 0,
      contract_type: a?.contract_type ?? "permanent",
      status: a?.status ?? "active",
      start_date: a?.start_date ?? "",
      end_date: a?.end_date ?? "",
      salary: a?.salary ?? "",
      salary_currency: a?.salary_currency ?? "COP",
      salary_type: a?.salary_type ?? "monthly",
      benefits: a?.benefits ?? [],
      notes: a?.notes ?? "",
    },
  })

  const isSubmitting = create.isPending || update.isPending

  const onSubmit = async (values: ContractFormValues) => {
    const payload: ContractCreateData = {
      ...values,
      end_date: values.end_date || null,
      salary: values.salary || null,
      notes: values.notes || null,
    }
    try {
      if (mode === "create") await create.mutateAsync(payload)
      else if (contract) await update.mutateAsync({ id: contract.id, ...payload } as ContractUpdateData)
      onSuccess?.()
    } catch {
      // Handled in mutation hooks
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <ContractCoreFields form={form} />
      <ContractCompensationFields form={form} />
      <ContractBenefitsField form={form} />
      <Field>
        <FieldLabel htmlFor="notes">{t("contracts.form.notes")}</FieldLabel>
        <Textarea id="notes" rows={3} {...form.register("notes")} placeholder={t("contracts.form.notes_placeholder")} />
      </Field>
      <div className="flex justify-end gap-2 pt-4">
        {onCancel && <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>{t("contracts.buttons.cancel")}</Button>}
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {mode === "create" ? t("contracts.buttons.create") : t("contracts.buttons.save")}
        </Button>
      </div>
    </form>
  )
}
