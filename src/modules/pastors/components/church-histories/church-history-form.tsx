"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useTranslation } from "@/context/i18n-context"
import { useChurchHistoriesMutations } from "@/modules/pastors/hooks/usePastorsMutations"
import {
  ChurchHistoryCreateData,
  ChurchHistoryResource,
  ChurchHistoryUpdateData,
} from "@/modules/pastors/types"
import {
  ChurchHistoryFormData,
  getChurchHistorySchema,
} from "@/modules/pastors/validations"
import { ChurchHistoryFields } from "./church-history-fields"

interface Props {
  pastorId: string | number
  history?: ChurchHistoryResource
  mode: "create" | "edit"
  onSuccess?: () => void
  onCancel?: () => void
}

export function ChurchHistoryForm({ pastorId, history, mode, onSuccess, onCancel }: Props) {
  const { t } = useTranslation()
  const { create, update } = useChurchHistoriesMutations(pastorId)
  const a = history?.attributes

  const form = useForm<ChurchHistoryFormData>({
    resolver: zodResolver(getChurchHistorySchema(t)),
    defaultValues: {
      church_id: a?.church_id ? String(a.church_id) : "none",
      church_name: a?.church_name ?? "",
      church_location: a?.church_location ?? "",
      role: a?.role ?? "",
      start_date: a?.start_date ?? "",
      end_date: a?.end_date ?? "",
      is_current: a?.is_current ?? false,
      reason_for_leaving: a?.reason_for_leaving ?? "",
      notes: a?.notes ?? "",
    },
  })

  const isSubmitting = create.isPending || update.isPending

  const onSubmit = async (values: ChurchHistoryFormData) => {
    const payload: Omit<ChurchHistoryCreateData, "pastor_id"> = {
      church_id: values.church_id && values.church_id !== "none" ? Number(values.church_id) : null,
      church_name: values.church_name,
      church_location: values.church_location || null,
      role: values.role,
      start_date: values.start_date,
      end_date: values.is_current ? null : values.end_date || null,
      is_current: values.is_current,
      reason_for_leaving: values.is_current ? null : values.reason_for_leaving || null,
      notes: values.notes || null,
    }
    try {
      if (mode === "create") {
        await create.mutateAsync(payload)
      } else if (history) {
        await update.mutateAsync({ id: history.id, ...payload } as ChurchHistoryUpdateData)
      }
      onSuccess?.()
    } catch {
      // Handled in mutation hooks
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <ChurchHistoryFields form={form} />
      <div className="flex gap-3 justify-end pt-2">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
          {t("pastors.church_history.form.cancel")}
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {mode === "create" ? t("pastors.church_history.form.add") : t("pastors.church_history.form.save")}
        </Button>
      </div>
    </form>
  )
}
