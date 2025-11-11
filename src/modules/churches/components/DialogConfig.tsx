'use client'

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"


export default function DialogConfig(
  {
    showDialog,
    setShowDialogAction,
  }: {
    showDialog: boolean,
    setShowDialogAction: (showDialog: boolean) => void,
  }) {
  return (
    <Dialog open={showDialog} onOpenChange={(showDialog) => setShowDialogAction(showDialog)}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Are you absolutely sure?</DialogTitle>
          <DialogDescription>
            This action cannot be undone. This will permanently delete your account
            and remove your data from our servers.
          </DialogDescription>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  )
}