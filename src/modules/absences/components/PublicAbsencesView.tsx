"use client"

import { useState } from "react"
import { AlertCircle, Loader2, PlusCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useTranslation } from "@/context/i18n-context"
import type { MemberLookupData } from "@/modules/members/api-client/members"
import { usePublicAbsenceMutations, usePublicAbsenceVacationBalance, usePublicMemberAbsences } from "../hooks/usePublicAbsences"
import { AbsenceResource, AbsenceStatus } from "../types"
import { PublicAbsenceCard } from "./public/public-absence-card"
import { PublicCancelDialog } from "./public/public-cancel-dialog"
import { PublicEmptyState } from "./public/public-empty-state"
import { PublicMemberBanner } from "./public/public-member-banner"

interface Props {
  member: MemberLookupData
  onLogout: () => void
  onRequestNew: () => void
}

const STATUSES: AbsenceStatus[] = ["requested", "approved", "rejected", "cancelled"]

export function PublicAbsencesView({ member, onLogout, onRequestNew }: Props) {
  const { t } = useTranslation()
  const [statusFilter, setStatusFilter] = useState("all")
  const [toCancel, setToCancel] = useState<AbsenceResource | null>(null)
  const isStaff = Boolean(member.is_pastor || member.is_employee)
  const credentials = { member_id: member.id, document_number: member.document_number }

  const { data, isLoading } = usePublicMemberAbsences({ ...credentials, status: statusFilter === "all" ? undefined : (statusFilter as AbsenceStatus) })
  const { data: balance } = usePublicAbsenceVacationBalance({ ...credentials, enabled: isStaff })
  const { cancelAbsence, isCancelling } = usePublicAbsenceMutations()
  const absences = data?.data ?? []

  const confirmCancel = async () => {
    if (!toCancel) return
    try {
      await cancelAbsence.mutateAsync({ id: toCancel.id, ...credentials })
      setToCancel(null)
    } catch {
      // Toast handled in mutation hook
    }
  }

  return (
    <div className="space-y-6">
      <PublicMemberBanner member={member} isStaff={isStaff} balance={balance} onLogout={onLogout} />

      {!isStaff && (
        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-900 dark:text-amber-200 text-sm flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-semibold text-sm">{t("absences.public.member_access_title")}</p>
            <p className="text-xs text-amber-800/90 dark:text-amber-300/90 leading-relaxed">{t("absences.public.member_access_description")}</p>
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-4">
        <Tabs value={statusFilter} onValueChange={setStatusFilter}>
          <TabsList className="bg-muted/50 p-1">
            <TabsTrigger value="all" className="text-xs">{t("absences.tabs.all")} ({data?.meta?.total ?? absences.length})</TabsTrigger>
            {STATUSES.map((s) => (
              <TabsTrigger key={s} value={s} className="text-xs">{t(`absences.statuses.${s}`)}</TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        {isStaff && (
          <Button size="sm" onClick={onRequestNew} className="font-medium shadow-sm hover:shadow">
            <PlusCircle className="h-4 w-4 mr-1.5" />
            {t("absences.actions.request_absence")}
          </Button>
        )}
      </div>

      {isLoading ? (
        <div className="py-16 text-center space-y-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto" />
          <p className="text-sm text-muted-foreground">{t("common.loading")}</p>
        </div>
      ) : absences.length === 0 ? (
        <PublicEmptyState statusFilter={statusFilter} isStaff={isStaff} onRequestNew={onRequestNew} />
      ) : (
        <div className="space-y-4">
          {absences.map((a) => <PublicAbsenceCard key={a.id} absence={a} onCancel={setToCancel} />)}
        </div>
      )}

      <PublicCancelDialog absence={toCancel} isCancelling={isCancelling} onClose={() => setToCancel(null)} onConfirm={confirmCancel} />
    </div>
  )
}
