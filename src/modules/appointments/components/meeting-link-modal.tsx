'use client'

import { useMemo, useEffect } from 'react'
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
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Loader2, Video } from 'lucide-react'
import { useTranslation } from '@/context/i18n-context'
import { createMeetingLinkSchema, MeetingLinkFormValues } from '@/modules/appointments/validations'

interface MeetingLinkModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: (meeting_link: string) => Promise<void>
  isPending?: boolean
  initialValue?: string | null
}

export function MeetingLinkModal({
  open,
  onOpenChange,
  onConfirm,
  isPending = false,
  initialValue = '',
}: MeetingLinkModalProps) {
  const { t } = useTranslation()
  const schema = useMemo(() => createMeetingLinkSchema(t), [t])

  const form = useForm<MeetingLinkFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      meeting_link: initialValue || '',
    },
  })

  useEffect(() => {
    if (open) {
      form.reset({ meeting_link: initialValue || '' })
    }
  }, [open, initialValue, form])

  const handleConfirm = form.handleSubmit(async (data) => {
    await onConfirm(data.meeting_link)
    form.reset()
    onOpenChange(false)
  })

  const handleClose = (newOpen: boolean) => {
    if (!newOpen) form.reset()
    onOpenChange(newOpen)
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Video className="h-5 w-5 text-primary shrink-0" />
            <span>{t('appointments.actions.meeting_link_title') || 'Asignar Enlace Virtual'}</span>
          </DialogTitle>
          <DialogDescription>
            {t('appointments.actions.meeting_link_description') ||
              'Ingresa o actualiza la URL para la reunión virtual (Google Meet, Zoom, Teams, etc.).'}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={handleConfirm} className="space-y-4 py-2">
            <FormField
              control={form.control}
              name="meeting_link"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('appointments.actions.meeting_link_label') || 'Enlace de la reunión'}</FormLabel>
                  <FormControl>
                    <Input
                      placeholder={t('appointments.actions.meeting_link_placeholder') || 'https://meet.google.com/...'}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => handleClose(false)}
                disabled={isPending}
              >
                {t('appointments.actions.cancel') || 'Cancelar'}
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {t('appointments.actions.meeting_link_button') || 'Guardar enlace'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
