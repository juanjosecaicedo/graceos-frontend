"use client"

import { useState } from "react"
import { Plus } from "lucide-react"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Skeleton } from "@/components/ui/skeleton"
import { useTranslation } from "@/context/i18n-context"
import { useChurchHistoriesMutations } from "@/modules/pastors/hooks/usePastorsMutations"
import { usePastorChurchHistories } from "@/modules/pastors/hooks/usePastorsQueries"
import { ChurchHistoryResource } from "@/modules/pastors/types"
import { ChurchHistoryForm } from "./church-history-form"
import { ChurchHistoryItem } from "./church-history-item"

export function ChurchHistoriesTab({ pastorId }: { pastorId: string }) {
  const { t } = useTranslation()
  const { data, isLoading } = usePastorChurchHistories(pastorId)
  const { destroy } = useChurchHistoriesMutations(pastorId)

  const [createOpen, setCreateOpen] = useState(false)
  const [editHistory, setEditHistory] = useState<ChurchHistoryResource | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const histories = data?.data ?? []

  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-20 w-full rounded-xl" />
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-muted-foreground">
          {t("pastors.church_history.count").replace("{count}", String(histories.length))}
        </p>
        <Button size="sm" onClick={() => setCreateOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          {t("pastors.church_history.add")}
        </Button>
      </div>

      {histories.length === 0 ? (
        <Card><CardContent className="py-12 text-center text-muted-foreground text-sm">{t("pastors.church_history.empty")}</CardContent></Card>
      ) : (
        <div className="relative">
          <div className="absolute left-5 top-0 bottom-0 w-0.5 bg-border" />
          <div className="space-y-3">
            {histories.map((h) => (
              <ChurchHistoryItem key={h.id} history={h} onEdit={setEditHistory} onDelete={setDeleteId} />
            ))}
          </div>
        </div>
      )}

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{t("pastors.church_history.create_title")}</DialogTitle></DialogHeader>
          <ChurchHistoryForm pastorId={pastorId} mode="create" onSuccess={() => setCreateOpen(false)} onCancel={() => setCreateOpen(false)} />
        </DialogContent>
      </Dialog>

      <Dialog open={!!editHistory} onOpenChange={(open) => !open && setEditHistory(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{t("pastors.church_history.edit_title")}</DialogTitle></DialogHeader>
          {editHistory && (
            <ChurchHistoryForm pastorId={pastorId} history={editHistory} mode="edit" onSuccess={() => setEditHistory(null)} onCancel={() => setEditHistory(null)} />
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>{t("pastors.church_history.delete_title")}</AlertDialogTitle><AlertDialogDescription>{t("pastors.church_history.delete_desc")}</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
            <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={async () => { if (deleteId) { await destroy.mutateAsync(deleteId); setDeleteId(null) } }}>{t("common.delete")}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
