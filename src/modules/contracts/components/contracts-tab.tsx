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
import { Plus, Pencil, Trash2, AlertTriangle, FileText, CheckCircle2 } from "lucide-react"
import { useContracts } from "../hooks/useContracts"
import { useContractsMutations } from "../hooks/useContractsMutations"
import { ContractForm } from "./contract-form"
import {
  ContractResource,
  CONTRACT_TYPE_LABELS,
  CONTRACT_STATUS_LABELS,
  SALARY_TYPE_LABELS,
} from "../types"
import { useTranslation } from "@/context/i18n-context"

interface Props {
  parentType: "pastors" | "employees"
  parentId: string | number
  churchId?: number | null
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

export function ContractsTab({ parentType, parentId, churchId }: Props) {
  const { t } = useTranslation()
  const { data, isLoading } = useContracts(parentType, parentId)
  const { destroy } = useContractsMutations(parentType, parentId)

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
          {t("contracts.count").replace("{count}", String(contracts.length))}
        </p>
        <Button size="sm" onClick={() => setCreateOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          {t("contracts.new")}
        </Button>
      </div>

      {contracts.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground text-sm">
            <FileText className="mx-auto h-10 w-10 opacity-30 mb-2" />
            <p>{t("contracts.empty")}</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {contracts.map((c) => {
            const attrs = c.attributes
            const expiring = isExpiringSoon(attrs.end_date)
            const isActive = attrs.status === "active"

            return (
              <Card key={c.id} className={isActive ? "border-primary/40 bg-card/60 shadow-sm" : "border-border/60"}>
                <CardHeader className="pb-2 pt-4 px-4 flex flex-row items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CardTitle className="text-base font-semibold flex items-center gap-2">
                      {t(CONTRACT_TYPE_LABELS[attrs.contract_type] ?? attrs.contract_type)}
                      {isActive && (
                        <CheckCircle2 className="h-4 w-4 text-emerald-500 inline" />
                      )}
                    </CardTitle>
                    <Badge variant={CONTRACT_STATUS_VARIANTS[attrs.status] ?? "secondary"}>
                      {t(CONTRACT_STATUS_LABELS[attrs.status] ?? attrs.status)}
                    </Badge>
                    {expiring && (
                      <Badge variant="destructive" className="gap-1 animate-pulse">
                        <AlertTriangle className="h-3 w-3" />
                        {t("contracts.expiring_soon")}
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8"
                      onClick={() => setEditContract(c)}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8 text-destructive hover:text-destructive"
                      onClick={() => setDeleteId(String(c.id))}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="px-4 pb-4 pt-0 text-sm space-y-2">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                    <div>
                      <span className="text-muted-foreground block">{t("contracts.start_date")}:</span>
                      <span className="font-medium">{attrs.start_date}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block">{t("contracts.end_date")}:</span>
                      <span className="font-medium">{attrs.end_date ?? t("contracts.indefinite")}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block">{t("contracts.salary")}:</span>
                      <span className="font-medium">
                        {attrs.salary
                          ? `${Number(attrs.salary).toLocaleString()} ${attrs.salary_currency || "COP"}`
                          : "—"}
                        {attrs.salary_type && ` (${t(SALARY_TYPE_LABELS[attrs.salary_type])})`}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block">{t("contracts.church")}:</span>
                      <span className="font-medium">{attrs.church?.data?.name ?? "—"}</span>
                    </div>
                  </div>

                  {attrs.benefits && attrs.benefits.length > 0 && (
                    <div className="pt-2">
                      <span className="text-xs text-muted-foreground block mb-1">{t("contracts.benefits")}:</span>
                      <div className="flex flex-wrap gap-1">
                        {attrs.benefits.map((b, i) => (
                          <Badge key={i} variant="outline" className="text-xs font-normal">
                            {b}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {attrs.notes && (
                    <p className="text-xs text-muted-foreground italic pt-1">{attrs.notes}</p>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      {/* Modal Creación */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{t("contracts.create_modal_title")}</DialogTitle>
          </DialogHeader>
          <ContractForm
            parentType={parentType}
            parentId={parentId}
            defaultChurchId={churchId}
            mode="create"
            onSuccess={() => setCreateOpen(false)}
            onCancel={() => setCreateOpen(false)}
          />
        </DialogContent>
      </Dialog>

      {/* Modal Edición */}
      <Dialog open={!!editContract} onOpenChange={(open) => !open && setEditContract(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{t("contracts.edit_modal_title")}</DialogTitle>
          </DialogHeader>
          {editContract && (
            <ContractForm
              parentType={parentType}
              parentId={parentId}
              defaultChurchId={churchId}
              contract={editContract}
              mode="edit"
              onSuccess={() => setEditContract(null)}
              onCancel={() => setEditContract(null)}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Modal Confirmar Borrado */}
      <AlertDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("contracts.delete_dialog_title")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("contracts.delete_dialog_desc")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("contracts.buttons.cancel")}</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive hover:bg-destructive/90"
              onClick={async () => {
                if (deleteId) {
                  await destroy.mutateAsync(deleteId)
                  setDeleteId(null)
                }
              }}
            >
              {t("contracts.buttons.delete")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
