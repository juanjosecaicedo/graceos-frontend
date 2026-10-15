'use client'

import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { useTranslation } from '@/context/i18n-context'

interface DataTableDeleteDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    onConfirm: () => void
    title?: string
    description?: string
    confirmButtonText?: string
    cancelButtonText?: string
}

export function DataTableDeleteDialog({
    open,
    onOpenChange,
    onConfirm,
    title = 'data_table.delete_dialog.title',
    description = 'data_table.delete_dialog.description',
    confirmButtonText = 'data_table.delete_dialog.confirm',
    cancelButtonText = 'data_table.delete_dialog.cancel'
}: DataTableDeleteDialogProps) {
    const { t } = useTranslation()

    return (
        <AlertDialog open={open} onOpenChange={onOpenChange}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>{t(title)}</AlertDialogTitle>
                    <AlertDialogDescription>
                        {t(description)}
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>{t(cancelButtonText)}</AlertDialogCancel>
                    <AlertDialogAction
                        onClick={onConfirm}
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    >
                        {t(confirmButtonText)}
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    )
}