'use client'

import { useMemo } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog'
import { Form } from '@/components/ui/form'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Loader2 } from 'lucide-react'
import { useTranslation } from '@/context/i18n-context'
import { createReasonSchema, ReasonFormValues } from '@/modules/appointments/validations'

interface AbsentModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: (reason: string) => Promise<void>
  isPending?: boolean
}

export function AbsentModal({ open, onOpenChange, onConfirm, isPending }: AbsentModalProps) {
  const { t } = useTranslation()
  const schema = useMemo(() => createReasonSchema(t), [t])

  const form = useForm<ReasonFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { reason: '' },
  })

  const handleConfirm = form.handleSubmit(async ({ reason }) => {
    await onConfirm(reason.trim())
    form.reset()
    onOpenChange(false)
  })

  const handleClose = (open: boolean) => {
    if (!open) form.reset()
    onOpenChange(open)
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t('appointments.actions.absent_title')}</DialogTitle>
          <DialogDescription>{t('appointments.actions.absent_description')}</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={handleConfirm} className="space-y-3 py-2">
            <Label htmlFor="absent-reason">{t('appointments.actions.absent_reason_label')} *</Label>
            <Textarea
              id="absent-reason"
              placeholder={t('appointments.actions.absent_reason_placeholder')}
              rows={4}
              {...form.register('reason')}
              className={form.formState.errors.reason ? 'border-destructive' : ''}
            />
            {form.formState.errors.reason && (
              <p className="text-xs text-destructive">{form.formState.errors.reason.message}</p>
            )}
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => handleClose(false)}
                disabled={isPending}
              >
                {t('appointments.actions.cancel')}
              </Button>
              <Button type="submit" variant="destructive" disabled={isPending}>
                {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {t('appointments.actions.absent_button')}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
