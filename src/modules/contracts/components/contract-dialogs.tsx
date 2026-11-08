"use client"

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
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { useTranslation } from "@/context/i18n-context"
import { ContractResource } from "../types"
import { ContractForm } from "./contract-form"

interface Props {
  parentType: "pastors" | "employees"
  parentId: string | number
  churchId?: number | null
  createOpen: boolean
  setCreateOpen: (v: boolean) => void
  editContract: ContractResource | null
  setEditContract: (c: ContractResource | null) => void
  deleteId: string | null
  setDeleteId: (id: string | null) => void
  onDestroy: (id: string) => Promise<void>
}

export function ContractDialogs({
  parentType,
  parentId,
  churchId,
  createOpen,
  setCreateOpen,
  editContract,
  setEditContract,
  deleteId,
  setDeleteId,
  onDestroy,
}: Props) {
  const { t } = useTranslation()

  return (
    <>
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{t("contracts.create_modal_title")}</DialogTitle></DialogHeader>
          <ContractForm parentType={parentType} parentId={parentId} defaultChurchId={churchId} mode="create" onSuccess={() => setCreateOpen(false)} onCancel={() => setCreateOpen(false)} />
        </DialogContent>
      </Dialog>

      <Dialog open={!!editContract} onOpenChange={(open) => !open && setEditContract(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{t("contracts.edit_modal_title")}</DialogTitle></DialogHeader>
          {editContract && (
            <ContractForm parentType={parentType} parentId={parentId} defaultChurchId={churchId} contract={editContract} mode="edit" onSuccess={() => setEditContract(null)} onCancel={() => setEditContract(null)} />
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("contracts.delete_dialog_title")}</AlertDialogTitle>
            <AlertDialogDescription>{t("contracts.delete_dialog_desc")}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("contracts.buttons.cancel")}</AlertDialogCancel>
            <AlertDialogAction className="bg-destructive hover:bg-destructive/90" onClick={async () => { if (deleteId) { await onDestroy(deleteId); setDeleteId(null) } }}>
              {t("contracts.buttons.delete")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}

