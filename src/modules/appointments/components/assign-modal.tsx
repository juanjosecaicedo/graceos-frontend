'use client'

import { useMemo } from 'react'
import { useForm, Controller } from 'react-hook-form'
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Loader2 } from 'lucide-react'
import { useAvailableAssignees } from '@/modules/appointments/hooks/useAppointmentsQueries'
import { useTranslation } from '@/context/i18n-context'
import { createAssignSchema, AssignFormValues } from '@/modules/appointments/validations'

interface AssignModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: (assignee_id: number) => Promise<void>
  isPending?: boolean
  church_id?: number | null
}

export function AssignModal({ open, onOpenChange, onConfirm, isPending, church_id }: AssignModalProps) {
  const { t } = useTranslation()
  const schema = useMemo(() => createAssignSchema(t), [t])
  const { data, isLoading } = useAvailableAssignees(church_id, { enabled: open })

  const form = useForm<AssignFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { assignee_id: '' },
  })

  const handleConfirm = form.handleSubmit(async ({ assignee_id }) => {
    await onConfirm(Number(assignee_id))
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
          <DialogTitle>{t('appointments.actions.assign_title')}</DialogTitle>
          <DialogDescription>{t('appointments.actions.assign_description')}</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={handleConfirm} className="space-y-3 py-2">
            <Label>{t('appointments.actions.assign_assignee_label')}</Label>
            {isLoading ? (
              <div className="flex justify-center py-4">
                <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
              </div>
            ) : (
              <Controller
                control={form.control}
                name="assignee_id"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger
                      className={form.formState.errors.assignee_id ? 'border-destructive' : ''}
                    >
                      <SelectValue
                        placeholder={t('appointments.actions.assign_assignee_placeholder')}
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {data?.data.map((a) => (
                        <SelectItem key={a.id} value={String(a.id)}>
                          {a.first_name + ' ' + a.last_name}
                          {a.is_pastor && (
                            <span className="ml-2 text-xs text-muted-foreground">(Pastor)</span>
                          )}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            )}
            {form.formState.errors.assignee_id && (
              <p className="text-xs text-destructive">
                {form.formState.errors.assignee_id.message}
              </p>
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
              <Button type="submit" disabled={isPending}>
                {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {t('appointments.actions.assign_button')}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
