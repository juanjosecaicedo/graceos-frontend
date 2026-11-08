"use client"

import { useMemo, useState } from "react"
import { DataTable, type DataTableFilter } from "@/components/data-table"
import { useTranslation } from "@/context/i18n-context"
import { useAbsencesMutations } from "../hooks/useAbsencesMutations"
import { useAbsences, useAbsenceStatistics } from "../hooks/useAbsencesQueries"
import { AbsenceFilters, AbsenceResource } from "../types"
import { getAbsenceColumns } from "./absence-columns"
import { AbsenceBatchBar } from "./absence-batch-bar"
import { AbsenceCategoryTabs } from "./absence-category-tabs"
import { AbsenceStatsCards } from "./absence-stats-cards"
import { ApproveRejectDialog } from "./approve-reject-dialog"

type DialogState = { mode: "approve" | "reject"; item: AbsenceResource | null } | null

export function AbsencesContent() {
  const { t } = useTranslation()
  const [tab, setTab] = useState("all")
  const [filters, setFilters] = useState<AbsenceFilters>({})
  const [page, setPage] = useState(1)
  const [perPage, setPerPage] = useState(15)
  const [selected, setSelected] = useState<string[]>([])
  const [dialog, setDialog] = useState<DialogState>(null)

  const { data: stats, isLoading: statsLoading } = useAbsenceStatistics()
  const query = { ...filters, category: tab !== "all" ? tab : undefined, page, per_page: perPage }
  const { data, isLoading, refetch } = useAbsences(query)
  const { approve, reject, batchApprove, batchReject, destroy, isLoading: busy } = useAbsencesMutations()

  const update = (patch: Partial<AbsenceFilters>) => { setFilters((p) => ({ ...p, ...patch })); setPage(1); setSelected([]) }
  const toggle = (id: string, checked: boolean) => setSelected((p) => (checked ? [...p, id] : p.filter((x) => x !== id)))

  const columns = useMemo(
    () => getAbsenceColumns({
      t,
      selectedIds: selected,
      onToggleSelect: toggle,
      onApprove: (item) => setDialog({ mode: "approve", item }),
      onReject: (item) => setDialog({ mode: "reject", item }),
      onDelete: (item) => { if (confirm(t("absences.messages.confirm_delete"))) destroy.mutate(item.id) },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [t, selected],
  )

  const handleApprove = async () => {
    if (dialog?.item) await approve.mutateAsync(dialog.item.id)
    else { await batchApprove.mutateAsync(selected); setSelected([]) }
  }
  const handleReject = async (reason: string) => {
    if (dialog?.item) await reject.mutateAsync({ id: dialog.item.id, data: { rejection_reason: reason } })
    else { await batchReject.mutateAsync({ ids: selected, rejection_reason: reason }); setSelected([]) }
  }

  const statusOptions = ["requested", "approved", "rejected", "cancelled"].map((s) => ({ label: t(`absences.statuses.${s}`), value: s }))
  const dataTableFilters: DataTableFilter[] = [
    { key: "status", label: t("absences.columns.status"), value: filters.status ?? "all", onChange: (v: string) => update({ status: v === "all" ? undefined : v }), options: [{ label: t("common.all"), value: "all" }, ...statusOptions] },
    { key: "beneficiary_type", label: t("absences.beneficiary_type"), value: filters.absentable_type ?? "all", onChange: (v: string) => update({ absentable_type: v === "all" ? undefined : v }), options: [{ label: t("common.all"), value: "all" }, { label: t("absences.employees"), value: "employee" }, { label: t("absences.pastors"), value: "pastor" }] },
  ]

  return (
    <div className="flex flex-col gap-6 pb-12">
      <AbsenceStatsCards stats={stats} isLoading={statsLoading} />
      <div className="space-y-4">
        <AbsenceCategoryTabs value={tab} onChange={(v) => { setTab(v); setPage(1); setSelected([]) }} />
        <AbsenceBatchBar count={selected.length} disabled={busy} onApprove={() => setDialog({ mode: "approve", item: null })} onReject={() => setDialog({ mode: "reject", item: null })} onClear={() => setSelected([])} />
        <DataTable
          columns={columns}
          data={data?.data ?? []}
          filters={dataTableFilters}
          loading={isLoading}
          searchPlaceholder={t("absences.search_placeholder")}
          onSearchChange={(s) => update({ search: s || undefined })}
          onChangeChurch={(church_id) => update({ church_id })}
          onRefresh={refetch}
          pagination={data?.meta ? { page, pageSize: perPage, total: data.meta.total, onPageChange: (p) => { setPage(p); setSelected([]) }, onPageSizeChange: (s) => { setPerPage(s); setPage(1); setSelected([]) } } : undefined}
          emptyMessage={t("absences.messages.empty")}
        />
      </div>
      <ApproveRejectDialog
        absence={dialog?.item}
        batchCount={dialog && !dialog.item ? selected.length : undefined}
        mode={dialog?.mode ?? null}
        isOpen={!!dialog}
        onClose={() => setDialog(null)}
        onApprove={handleApprove}
        onReject={handleReject}
        isLoading={busy}
      />
    </div>
  )
}
