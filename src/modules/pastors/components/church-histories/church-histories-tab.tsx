"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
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
import { Skeleton } from "@/components/ui/skeleton"
import { Plus, Pencil, Trash2, MapPin, CheckCircle2 } from "lucide-react"
import { usePastorChurchHistories } from "@/modules/pastors/hooks/usePastorsQueries"
import { useChurchHistoriesMutations } from "@/modules/pastors/hooks/usePastorsMutations"
import { ChurchHistoryForm } from "./church-history-form"
import { ChurchHistoryResource } from "@/modules/pastors/types"
import { useTranslation } from "@/context/i18n-context"

interface Props {
  pastorId: string
}

export function ChurchHistoriesTab({ pastorId }: Props) {
  const { t, locale } = useTranslation()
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
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground text-sm">
            {t("pastors.church_history.empty")}
          </CardContent>
        </Card>
      ) : (
        <div className="relative">
          <div className="absolute left-5 top-0 bottom-0 w-0.5 bg-border" />
          <div className="space-y-3">
            {histories.map((h) => {
              const a = h.attributes
              return (
                <div key={h.id} className="relative flex gap-4 pl-12">
                  <div className={`absolute left-3.5 top-3 h-3 w-3 rounded-full border-2 ${a.is_current ? "bg-primary border-primary" : "bg-background border-muted-foreground"}`} />
                  <Card className="flex-1">
                    <CardContent className="pt-4 pb-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-semibold text-sm">{a.church_name}</span>
                            {a.is_current && (
                              <Badge className="text-xs gap-1">
                                <CheckCircle2 className="h-3 w-3" />
                                {t("pastors.church_history.current")}
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground mt-0.5">{a.role}</p>
                          {a.church_location && (
                            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                              <MapPin className="h-3 w-3" />
                              {a.church_location}
                            </p>
                          )}
                          <p className="text-xs text-muted-foreground mt-1">
                            {new Date(a.start_date).toLocaleDateString(locale === "en" ? "en-US" : "es-CO", { year: "numeric", month: "short" })}
                            {" — "}
                            {a.end_date
                              ? new Date(a.end_date).toLocaleDateString(locale === "en" ? "en-US" : "es-CO", { year: "numeric", month: "short" })
                              : t("pastors.church_history.present")}
                          </p>
                          {a.reason_for_leaving && (
                            <p className="text-xs text-muted-foreground mt-1 italic">
                              {t("pastors.church_history.leaving_reason").replace("{reason}", a.reason_for_leaving)}
                            </p>
                          )}
                        </div>
                        <div className="flex gap-1 shrink-0">
                          <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => setEditHistory(h)}>
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button size="icon" variant="ghost" className="h-7 w-7 text-destructive hover:text-destructive" onClick={() => setDeleteId(h.id)}>
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )
            })}
          </div>
        </div>
      )}

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{t("pastors.church_history.create_title")}</DialogTitle>
          </DialogHeader>
          <ChurchHistoryForm pastorId={pastorId} mode="create" onSuccess={() => setCreateOpen(false)} onCancel={() => setCreateOpen(false)} />
        </DialogContent>
      </Dialog>

      <Dialog open={!!editHistory} onOpenChange={(open) => !open && setEditHistory(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{t("pastors.church_history.edit_title")}</DialogTitle>
          </DialogHeader>
          {editHistory && (
            <ChurchHistoryForm pastorId={pastorId} history={editHistory} mode="edit" onSuccess={() => setEditHistory(null)} onCancel={() => setEditHistory(null)} />
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("pastors.church_history.delete_title")}</AlertDialogTitle>
            <AlertDialogDescription>{t("pastors.church_history.delete_desc")}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={async () => { if (deleteId) { await destroy.mutateAsync(deleteId); setDeleteId(null) } }}
            >
              {t("common.delete")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
