"use client"

import { useState, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { Plus, Palmtree, Stethoscope, Clock, Filter } from "lucide-react"
import { useAbsences, useVacationBalance } from "../hooks/useAbsencesQueries"
import { useAbsencesMutations } from "../hooks/useAbsencesMutations"
import { VacationBalanceCard } from "./vacation-balance-card"
import { AbsenceForm } from "./absence-form"
import { ApproveRejectDialog } from "./approve-reject-dialog"
import { getAbsenceColumns } from "./absence-columns"
import { DataTable } from "@/components/data-table/data-table"
import {
  AbsenceResource,
  AbsenceCategory,
} from "../types"
import { useTranslation } from "@/context/i18n-context"
import { PermissionGuard } from "@/components/auth/permission-guard"
import { PERMISSIONS } from "@/lib/permissions"

interface AbsencesTabProps {
  absentableType: "employee" | "pastor"
  absentableId: string | number
  churchId?: number | null
  personName?: string
}

export function AbsencesTab({
  absentableType,
  absentableId,
  churchId,
  personName,
}: AbsencesTabProps) {
  const { t } = useTranslation()
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [actionItem, setActionItem] = useState<AbsenceResource | null>(null)
  const [dialogMode, setDialogMode] = useState<"approve" | "reject" | null>(null)

  const numericId = Number(absentableId)

  // Queries
  const { data: balance, isLoading: isBalanceLoading } = useVacationBalance({
    absentable_type: absentableType,
    absentable_id: numericId,
  })

  const { data: absencesData, isLoading: isAbsencesLoading, refetch } = useAbsences({
    absentable_type: absentableType,
    absentable_id: numericId,
    category: selectedCategory !== "all" ? (selectedCategory as AbsenceCategory) : undefined,
    per_page: 50,
  })

  // Mutations
  const { approve, reject, destroy, isLoading: isMutationLoading } = useAbsencesMutations()

  const handleApprove = async (id: string | number) => {
    await approve.mutateAsync(id)
    refetch()
  }

  const handleReject = async (id: string | number, reason: string) => {
    await reject.mutateAsync({ id, data: { rejection_reason: reason } })
    refetch()
  }

  const handleDelete = (item: AbsenceResource) => {
    if (confirm(t("absences.messages.confirm_delete"))) {
      destroy.mutate(item.id, {
        onSuccess: () => refetch(),
      })
    }
  }

  const columns = useMemo(
    () =>
      getAbsenceColumns({
        t,
        onApprove: (item) => {
          setActionItem(item)
          setDialogMode("approve")
        },
        onReject: (item) => {
          setActionItem(item)
          setDialogMode("reject")
        },
        onDelete: handleDelete,
      }),
    [t]
  )

  return (
    <div className="space-y-6">
      {/* Vacation Balance Summary */}
      <VacationBalanceCard
        balance={balance}
        isLoading={isBalanceLoading}
        personName={personName}
      />

      {/* Absences History & List Card */}
      <Card className="border border-border/80 shadow-2xs">
        <CardHeader className="pb-4 border-b border-border/60">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <CardTitle className="text-base font-bold">
                {t("absences.history_title")}
              </CardTitle>
              <CardDescription className="text-xs">
                {t("absences.history_description")}
              </CardDescription>
            </div>

            <div className="flex items-center gap-2">
              <PermissionGuard permissions={[PERMISSIONS.ABSENCES.CREATE]}>
                <Button
                  size="sm"
                  onClick={() => setIsCreateOpen(true)}
                  className="gap-1.5 h-8 text-xs font-semibold"
                >
                  <Plus className="size-3.5" />
                  {t("absences.actions.request_absence")}
                </Button>
              </PermissionGuard>
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-2 pt-3">
            <span className="text-xs text-muted-foreground flex items-center gap-1 mr-1">
              <Filter className="size-3" />
              {t("absences.filter_by")}:
            </span>
            <Button
              variant={selectedCategory === "all" ? "default" : "outline"}
              size="sm"
              className="h-7 text-xs px-2.5"
              onClick={() => setSelectedCategory("all")}
            >
              {t("common.all")}
            </Button>
            <Button
              variant={selectedCategory === "vacation" ? "default" : "outline"}
              size="sm"
              className="h-7 text-xs px-2.5 gap-1.5"
              onClick={() => setSelectedCategory("vacation")}
            >
              <Palmtree className="size-3 text-amber-500" />
              {t("absences.categories.vacation")}
            </Button>
            <Button
              variant={selectedCategory === "illness" ? "default" : "outline"}
              size="sm"
              className="h-7 text-xs px-2.5 gap-1.5"
              onClick={() => setSelectedCategory("illness")}
            >
              <Stethoscope className="size-3 text-rose-500" />
              {t("absences.categories.illness")}
            </Button>
            <Button
              variant={selectedCategory === "other" ? "default" : "outline"}
              size="sm"
              className="h-7 text-xs px-2.5 gap-1.5"
              onClick={() => setSelectedCategory("other")}
            >
              <Clock className="size-3 text-blue-500" />
              {t("absences.categories.other")}
            </Button>
          </div>
        </CardHeader>

        <CardContent className="pt-4">
          <DataTable
            columns={columns}
            data={absencesData?.data || []}
            loading={isAbsencesLoading}
          />
        </CardContent>
      </Card>

      {/* Modal Dialog for New Absence */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-lg">
              {t("absences.actions.request_absence")}
            </DialogTitle>
            <DialogDescription className="text-xs">
              {personName ? `${personName} • ` : ""}
              {t("absences.form.modal_description")}
            </DialogDescription>
          </DialogHeader>
          <div className="pt-2">
            <AbsenceForm
              mode="create"
              defaultAbsentableType={absentableType}
              defaultAbsentableId={numericId}
              defaultChurchId={churchId || undefined}
              onSuccess={() => {
                setIsCreateOpen(false)
                refetch()
              }}
            />
          </div>
        </DialogContent>
      </Dialog>

      {/* Approve / Reject Dialog */}
      <ApproveRejectDialog
        absence={actionItem}
        mode={dialogMode}
        isOpen={!!dialogMode}
        onClose={() => {
          setDialogMode(null)
          setActionItem(null)
        }}
        onApprove={handleApprove}
        onReject={handleReject}
        isLoading={isMutationLoading}
      />
    </div>
  )
}
