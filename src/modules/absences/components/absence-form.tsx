"use client"

import { useRouter } from "next/navigation"
import { useWatch } from "react-hook-form"
import { Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useTranslation } from "@/context/i18n-context"
import type { MemberLookupData } from "@/modules/members/api-client/members"
import { useAbsencesMutations } from "../hooks/useAbsencesMutations"
import { AbsenceResource, CreateAbsenceData } from "../types"
import type { AbsenceFormData } from "../validations"
import { AbsenceAdminBeneficiaryCard } from "./form/absence-admin-beneficiary-card"
import { AbsenceDetailsCard } from "./form/absence-details-card"
import { AbsenceNotStaffNotice } from "./form/absence-not-staff-notice"
import { AbsencePublicBeneficiaryCard } from "./form/absence-public-beneficiary-card"
import { AbsenceSummaryCard } from "./form/absence-summary-card"
import { useAbsenceForm } from "./form/use-absence-form"
import { VacationBalanceCard } from "./vacation-balance-card"

export interface AbsenceFormProps {
  initialData?: AbsenceResource
  mode: "create" | "edit"
  defaultAbsentableType?: "employee" | "pastor"
  defaultAbsentableId?: number
  defaultChurchId?: number
  onSuccess?: () => void
  isPublic?: boolean
  member?: MemberLookupData
  onSubmitOverride?: (data: AbsenceFormData) => Promise<void> | void
  isSubmittingOverride?: boolean
  onCancel?: () => void
}

export function AbsenceForm(props: AbsenceFormProps) {
  const { initialData, mode, defaultAbsentableId, defaultChurchId, onSuccess, isPublic = false, member, onSubmitOverride, isSubmittingOverride = false, onCancel } = props
  const router = useRouter()
  const { t } = useTranslation()
  const { create, update, isLoading } = useAbsencesMutations()
  const isStaff = isPublic ? Boolean(member?.is_pastor || member?.is_employee) : true

  const { form, balance, balanceLoading } = useAbsenceForm({ ...props, isPublic, isStaff })
  const category = useWatch({ control: form.control, name: "category" })
  const isBusy = isSubmittingOverride || isLoading

  const done = () => (onSuccess ? onSuccess() : router.push("/absences"))

  const onSubmit = async (values: AbsenceFormData) => {
    if (onSubmitOverride) return onSubmitOverride(values)
    const payload: CreateAbsenceData = {
      ...values,
      reason: values.reason || undefined,
      entity_name: values.entity_name || undefined,
      notes: values.notes || undefined,
      certificate: values.certificate || undefined,
    }
    if (mode === "create") create.mutate(payload, { onSuccess: done })
    else if (initialData) update.mutate({ id: initialData.id, ...payload }, { onSuccess: done })
  }

  if (isPublic && !isStaff) return <AbsenceNotStaffNotice onCancel={onCancel} />

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {isPublic && member ? (
            <AbsencePublicBeneficiaryCard form={form} member={member} />
          ) : (
            <AbsenceAdminBeneficiaryCard form={form} showChurch={!defaultChurchId} showPerson={!defaultAbsentableId} />
          )}
          <AbsenceDetailsCard form={form} initialData={initialData} />
        </div>

        <div className="space-y-6">
          {category === "vacation" && <VacationBalanceCard balance={balance} isLoading={balanceLoading} />}
          <AbsenceSummaryCard form={form} />
          <div className="flex flex-col gap-2">
            <Button type="submit" disabled={isBusy} className="w-full">
              {isBusy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {mode === "create" ? (isPublic ? t("absences.submit") : t("absences.actions.create")) : t("absences.actions.save")}
            </Button>
            <Button type="button" variant="outline" onClick={() => (onCancel ? onCancel() : router.back())} disabled={isBusy} className="w-full">
              {t("common.cancel")}
            </Button>
          </div>
        </div>
      </div>
    </form>
  )
}
