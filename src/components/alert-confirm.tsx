// src/components/ActionConfirmDialog.tsx
import * as React from "react"
import {Dialog, DialogContent, DialogHeader, DialogFooter, DialogTitle} from "@/components/ui/dialog"
import {Button} from "@/components/ui/button"

interface AlertConfirmDialogProps {
  open: boolean
  onConfirm: () => void
  onCancel: () => void
  title?: string
  message: string
  confirmText?: string
  cancelText?: string
}

export function AlertConfirm({
                                      open,
                                      onConfirm,
                                      onCancel,
                                      title = "Confirmar acción",
                                      message,
                                      confirmText = "Confirmar",
                                      cancelText = "Cancelar"
                                    }: AlertConfirmDialogProps) {
  return (
    <Dialog open={open} onOpenChange={open => !open && onCancel()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <div className="py-4">{message}</div>
        <DialogFooter>
          <Button variant="outline" onClick={onCancel}>
            {cancelText}
          </Button>
          <Button variant="destructive" onClick={onConfirm}>
            {confirmText}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}