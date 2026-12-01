"use client"

import { useMemo, useState } from "react"
import { Plus } from "lucide-react"
import { PermissionGuard } from "@/components/auth/permission-guard"
import { DataTable } from "@/components/data-table/data-table"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { useTranslation } from "@/context/i18n-context"
import { useTableUrlState } from "@/hooks/use-table-url-state"
import { PERMISSIONS } from "@/lib/permissions"
import { useAbsencesMutations } from "../hooks/useAbsencesMutations"
import { useAbsences, useVacationBalance } from "../hooks/useAbsencesQueries"
import { AbsenceResource } from "../types"
import { getAbsenceColumns } from "./absence-columns"
import { AbsenceCategoryTabs } from "./absence-category-tabs"
import { AbsenceForm } from "./absence-form"
import { ApproveRejectDialog } from "./approve-reject-dialog"
import { VacationBalanceCard } from "./vacation-balance-card"

interface Props {
  absentableType: "employee" | "pastor"
  absentableId: string | number
  churchId?: number | null
  personName?: string
}

const ABSENCES_TAB_SCHEMA = { category: { type: "string", defaultValue: "all" } } as const

export function AbsencesTab({ absentableType, absentableId, churchId, personName }: Props) {
  const { t } = useTranslation()
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [dialog, setDialog] = useState<{ mode: "approve" | "reject"; item: AbsenceResource } | null>(null)
  const id = Number(absentableId)

  const urlState = useTableUrlState({ schema: ABSENCES_TAB_SCHEMA, defaultPage: 1, defaultPageSize: 50, allowedPageSizes: [10, 15, 25, 50] })
  const { data: balance, isLoading: balanceLoading } = useVacationBalance({ absentable_type: absentableType, absentable_id: id })
  const { data, isLoading } = useAbsences({
    absentable_type: absentableType, absentable_id: id,
    category: urlState.filters.category !== "all" ? urlState.filters.category : undefined,
    search: urlState.search || undefined, page: urlState.page, per_page: urlState.perPage,
  })
  const { approve, reject, destroy, isLoading: busy } = useAbsencesMutations()

  const columns = useMemo(() => getAbsenceColumns({
    t,
    onApprove: (item) => setDialog({ mode: "approve", item }),
    onReject: (item) => setDialog({ mode: "reject", item }),
    onDelete: (item) => { if (confirm(t("absences.messages.confirm_delete"))) destroy.mutate(item.id) },
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [t])

  return (
    <div className="space-y-6">
      <VacationBalanceCard balance={balance} isLoading={balanceLoading} personName={personName} />
      <Card className="border border-border/80 shadow-2xs">
        <CardHeader className="pb-4 border-b border-border/60 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <CardTitle className="text-base font-bold">{t("absences.history_title")}</CardTitle>
              <CardDescription className="text-xs">{t("absences.history_description")}</CardDescription>
            </div>
            <PermissionGuard permissions={[PERMISSIONS.ABSENCES.CREATE]}>
              <Button size="sm" onClick={() => setIsCreateOpen(true)} className="gap-1.5 h-8 text-xs font-semibold">
                <Plus className="size-3.5" />{t("absences.actions.request_absence")}
              </Button>
            </PermissionGuard>
          </div>
          <AbsenceCategoryTabs value={urlState.filters.category} onChange={(v) => urlState.setFilter("category", v)} />
        </CardHeader>
        <CardContent className="pt-4">
          <DataTable
            columns={columns} data={data?.data ?? []} loading={isLoading}
            searchValue={urlState.search} onSearchChange={urlState.setSearch} onResetFilters={urlState.resetFilters}
            pagination={data?.meta ? { page: urlState.page, pageSize: urlState.perPage, total: data.meta.total, onPageChange: urlState.setPage, onPageSizeChange: urlState.setPageSize } : undefined}
            emptyMessage={t("absences.messages.empty")}
          />
        </CardContent>
      </Card>

      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-lg">{t("absences.actions.request_absence")}</DialogTitle>
            <DialogDescription className="text-xs">{personName ? `${personName} • ` : ""}{t("absences.form.modal_description")}</DialogDescription>
          </DialogHeader>
          <AbsenceForm mode="create" defaultAbsentableType={absentableType} defaultAbsentableId={id} defaultChurchId={churchId || undefined} onSuccess={() => setIsCreateOpen(false)} />
        </DialogContent>
      </Dialog>

      <ApproveRejectDialog
        absence={dialog?.item} mode={dialog?.mode ?? null} isOpen={!!dialog} onClose={() => setDialog(null)}
        onApprove={async () => { if (dialog) await approve.mutateAsync(dialog.item.id) }}
        onReject={async (reason) => { if (dialog) await reject.mutateAsync({ id: dialog.item.id, data: { rejection_reason: reason } }) }}
        isLoading={busy}
      />
    </div>
  )
}
