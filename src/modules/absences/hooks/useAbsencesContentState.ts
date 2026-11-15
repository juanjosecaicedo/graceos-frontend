import { useMemo, useState } from "react"
import { useTranslation } from "@/context/i18n-context"
import { useTableUrlState } from "@/hooks/use-table-url-state"
import { useAbsencesMutations } from "./useAbsencesMutations"
import { useAbsences, useAbsenceStatistics } from "./useAbsencesQueries"
import { AbsenceFilters, AbsenceResource } from "../types"

export type AbsenceDialogState = { mode: "approve" | "reject"; item: AbsenceResource | null } | null

const ABSENCES_TABLE_SCHEMA = {
  category: { type: "string", defaultValue: "all" },
  status: { type: "string", defaultValue: "all" },
  absentable_type: { type: "string", defaultValue: "all" },
  church_id: { type: "number" },
} as const

export function useAbsencesContentState() {
  const { t } = useTranslation()
  const [selected, setSelected] = useState<string[]>([])
  const [dialog, setDialog] = useState<AbsenceDialogState>(null)

  const urlState = useTableUrlState({
    schema: ABSENCES_TABLE_SCHEMA,
    defaultPage: 1,
    defaultPageSize: 15,
    allowedPageSizes: [5, 10, 15, 25, 50],
  })

  const query: AbsenceFilters = useMemo(() => ({
    search: urlState.search || undefined,
    category: urlState.filters.category !== "all" ? urlState.filters.category : undefined,
    status: urlState.filters.status !== "all" ? urlState.filters.status : undefined,
    absentable_type: urlState.filters.absentable_type !== "all" ? urlState.filters.absentable_type : undefined,
    church_id: urlState.filters.church_id,
    page: urlState.page,
    per_page: urlState.perPage,
  }), [urlState.search, urlState.filters, urlState.page, urlState.perPage])

  const { data: stats, isLoading: statsLoading } = useAbsenceStatistics()
  const { data, isLoading, refetch } = useAbsences(query)
  const { approve, reject, batchApprove, batchReject, destroy, isLoading: busy } = useAbsencesMutations()

  const toggle = (id: string, checked: boolean) =>
    setSelected((p) => (checked ? [...p, id] : p.filter((x) => x !== id)))

  const handleApprove = async () => {
    if (dialog?.item) await approve.mutateAsync(dialog.item.id)
    else { await batchApprove.mutateAsync(selected); setSelected([]) }
  }

  const handleReject = async (reason: string) => {
    if (dialog?.item) await reject.mutateAsync({ id: dialog.item.id, data: { rejection_reason: reason } })
    else { await batchReject.mutateAsync({ ids: selected, rejection_reason: reason }); setSelected([]) }
  }

  return {
    t, urlState, selected, setSelected, dialog, setDialog,
    stats, statsLoading, data, isLoading, refetch, busy, destroy,
    toggle, handleApprove, handleReject,
  }
}
