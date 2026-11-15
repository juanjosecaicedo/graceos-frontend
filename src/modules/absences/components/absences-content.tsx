"use client"

import { useMemo } from "react"
import { DataTable, type DataTableFilter } from "@/components/data-table"
import { getAbsenceColumns } from "./absence-columns"
import { AbsenceBatchBar } from "./absence-batch-bar"
import { AbsenceCategoryTabs } from "./absence-category-tabs"
import { AbsenceStatsCards } from "./absence-stats-cards"
import { ApproveRejectDialog } from "./approve-reject-dialog"
import { useAbsencesContentState } from "../hooks/useAbsencesContentState"

export function AbsencesContent() {
  const s = useAbsencesContentState()
  const { t, urlState, selected, setSelected, dialog, setDialog } = s

  const columns = useMemo(
    () => getAbsenceColumns({
      t,
      selectedIds: selected,
      onToggleSelect: s.toggle,
      onApprove: (item) => setDialog({ mode: "approve", item }),
      onReject: (item) => setDialog({ mode: "reject", item }),
      onDelete: (item) => { if (confirm(t("absences.messages.confirm_delete"))) s.destroy.mutate(item.id) },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [t, selected],
  )

  const statusOptions = ["requested", "approved", "rejected", "cancelled"].map((st) => ({
    label: t(`absences.statuses.${st}`), value: st,
  }))
  const dataTableFilters: DataTableFilter[] = [
    {
      key: "status", label: t("absences.columns.status"), value: urlState.filters.status,
      onChange: (v: string) => { urlState.setFilter("status", v); setSelected([]) },
      options: [{ label: t("common.all"), value: "all" }, ...statusOptions],
    },
    {
      key: "beneficiary_type", label: t("absences.beneficiary_type"), value: urlState.filters.absentable_type,
      onChange: (v: string) => { urlState.setFilter("absentable_type", v); setSelected([]) },
      options: [
        { label: t("common.all"), value: "all" },
        { label: t("absences.employees"), value: "employee" },
        { label: t("absences.pastors"), value: "pastor" },
      ],
    },
  ]

  return (
    <div className="flex flex-col gap-6 pb-12">
      <AbsenceStatsCards stats={s.stats} isLoading={s.statsLoading} />
      <div className="space-y-4">
        <AbsenceCategoryTabs value={urlState.filters.category} onChange={(v) => { urlState.setFilter("category", v); setSelected([]) }} />
        <AbsenceBatchBar count={selected.length} disabled={s.busy} onApprove={() => setDialog({ mode: "approve", item: null })} onReject={() => setDialog({ mode: "reject", item: null })} onClear={() => setSelected([])} />
        <DataTable
          columns={columns}
          data={s.data?.data ?? []}
          filters={dataTableFilters}
          loading={s.isLoading}
          searchPlaceholder={t("absences.search_placeholder")}
          searchValue={urlState.search}
          onSearchChange={(val) => { urlState.setSearch(val); setSelected([]) }}
          churchValue={urlState.filters.church_id ?? null}
          onChangeChurch={(church_id) => { urlState.setFilter("church_id", church_id ?? undefined); setSelected([]) }}
          onResetFilters={() => { urlState.resetFilters(); setSelected([]) }}
          onRefresh={s.refetch}
          pagination={s.data?.meta ? { page: urlState.page, pageSize: urlState.perPage, total: s.data.meta.total, onPageChange: (p) => { urlState.setPage(p); setSelected([]) }, onPageSizeChange: (sz) => { urlState.setPageSize(sz); setSelected([]) } } : undefined}
          emptyMessage={t("absences.messages.empty")}
        />
      </div>
      <ApproveRejectDialog
        absence={dialog?.item}
        batchCount={dialog && !dialog.item ? selected.length : undefined}
        mode={dialog?.mode ?? null}
        isOpen={!!dialog}
        onClose={() => setDialog(null)}
        onApprove={s.handleApprove}
        onReject={s.handleReject}
        isLoading={s.busy}
      />
    </div>
  )
}
