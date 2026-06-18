"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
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
import { Plus, Pencil, Trash2, AlertTriangle } from "lucide-react"
import { usePastorContracts } from "@/modules/pastors/hooks/usePastorsQueries"
import { useContractsMutations } from "@/modules/pastors/hooks/usePastorsMutations"
import { ContractForm } from "./contract-form"
import {
  ContractResource,
  CONTRACT_TYPE_LABELS,
  CONTRACT_STATUS_LABELS,
  SALARY_TYPE_LABELS,
} from "@/modules/pastors/types"
import { useTranslation } from "@/context/i18n-context"

interface Props {
  pastorId: string
}

const CONTRACT_STATUS_VARIANTS: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  active: "default",
  expired: "destructive",
  terminated: "outline",
  pending: "secondary",
}

function isExpiringSoon(endDate: string | null): boolean {
  if (!endDate) return false
  const end = new Date(endDate)
  const today = new Date()
  const in30 = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000)
  return end <= in30 && end >= today
}

export function ContractsTab({ pastorId }: Props) {
  const { t } = useTranslation()
  const { data, isLoading } = usePastorContracts(pastorId)
  const { destroy } = useContractsMutations(pastorId)

  const [createOpen, setCreateOpen] = useState(false)
  const [editContract, setEditContract] = useState<ContractResource | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const contracts = data?.data ?? []

  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 2 }).map((_, i) => (
          <Skeleton key={i} className="h-28 w-full rounded-xl" />
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-muted-foreground">
          {t("pastors.contracts.count").replace("{count}", String(contracts.length))}
        </p>
        <Button size="sm" onClick={() => setCreateOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          {t("pastors.contracts.new")}
        </Button>
      </div>

      {contracts.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground text-sm">
            {t("pastors.contracts.empty")}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {contracts.map((contract) => {
            const a = contract.attributes
            const expiring = a.status === "active" && isExpiringSoon(a.end_date)

            return (
              <Card key={contract.id} className={expiring ? "border-orange-400" : ""}>
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <CardTitle className="text-sm font-semibold">
                        {CONTRACT_TYPE_LABELS[a.contract_type] ?? a.contract_type}
                      </CardTitle>
                      <Badge variant={CONTRACT_STATUS_VARIANTS[a.status] ?? "outline"} className="text-xs">
                        {CONTRACT_STATUS_LABELS[a.status] ?? a.status}
                      </Badge>
                      {expiring && (
                        <Badge variant="outline" className="text-xs border-orange-400 text-orange-600 gap-1">
                          <AlertTriangle className="h-3 w-3" />
                          {t("pastors.contracts.expiring_soon")}
                        </Badge>
                      )}
                    </div>
                    <div className="flex gap-1 shrink-0">
                      <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => setEditContract(contract)}>
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button size="icon" variant="ghost" className="h-7 w-7 text-destructive hover:text-destructive" onClick={() => setDeleteId(contract.id)}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                    <div>
                      <p className="text-xs text-muted-foreground">{t("pastors.contracts.start")}</p>
                      <p className="font-medium">{new Date(a.start_date).toLocaleDateString("es")}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">{t("pastors.contracts.end")}</p>
                      <p className="font-medium">
                        {a.end_date ? new Date(a.end_date).toLocaleDateString("es") : t("pastors.contracts.indefinite")}
                      </p>
                    </div>
                    {a.salary && (
                      <div>
                        <p className="text-xs text-muted-foreground">{t("pastors.contracts.salary")}</p>
                        <p className="font-medium">
                          {Number(a.salary).toLocaleString("es")} {a.salary_currency ?? ""}
                          {a.salary_type && <span className="text-xs text-muted-foreground ml-1">/ {SALARY_TYPE_LABELS[a.salary_type]}</span>}
                        </p>
                      </div>
                    )}
                    {a.church && (
                      <div>
                        <p className="text-xs text-muted-foreground">{t("pastors.contracts.church")}</p>
                        <p className="font-medium">{a.church.data.name}</p>
                      </div>
                    )}
                  </div>
                  {a.notes && <p className="mt-2 text-xs text-muted-foreground">{a.notes}</p>}
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{t("pastors.contracts.create_title")}</DialogTitle>
          </DialogHeader>
          <ContractForm pastorId={pastorId} mode="create" onSuccess={() => setCreateOpen(false)} onCancel={() => setCreateOpen(false)} />
        </DialogContent>
      </Dialog>

      <Dialog open={!!editContract} onOpenChange={(open) => !open && setEditContract(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{t("pastors.contracts.edit_title")}</DialogTitle>
          </DialogHeader>
          {editContract && (
            <ContractForm pastorId={pastorId} contract={editContract} mode="edit" onSuccess={() => setEditContract(null)} onCancel={() => setEditContract(null)} />
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("pastors.contracts.delete_title")}</AlertDialogTitle>
            <AlertDialogDescription>{t("pastors.contracts.delete_desc")}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={async () => { if (deleteId) { await destroy.mutateAsync(deleteId); setDeleteId(null) } }}
            >
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
