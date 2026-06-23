'use client'

import { useEffect, useMemo } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Form } from '@/components/ui/form'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Loader2 } from 'lucide-react'
import { AppointmentCategoryResource, CreateCategoryData } from '@/modules/appointments/types'
import { useTranslation } from '@/context/i18n-context'
import { createCategorySchema, CategoryFormValues } from '@/modules/appointments/validations'

const DEFAULT_COLORS = [
  '#ef4444', '#f97316', '#f59e0b', '#10b981', '#06b6d4',
  '#3b82f6', '#8b5cf6', '#ec4899', '#6b7280', '#84cc16',
]

interface CategoryFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  selected: AppointmentCategoryResource | null
  onSubmit: (data: CreateCategoryData) => Promise<void>
  onReset: () => void
  isPending: boolean
}

export function CategoryFormDialog({
  open,
  onOpenChange,
  selected,
  onSubmit,
  onReset,
  isPending,
}: CategoryFormDialogProps) {
  const { t } = useTranslation()
  const schema = useMemo(() => createCategorySchema(t), [t])

  const form = useForm<CategoryFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      description: '',
      color: '#3b82f6',
      is_active: true,
    },
  })

  useEffect(() => {
    if (open) {
      form.reset(
        selected
          ? {
            name: selected.attributes.name,
            description: selected.attributes.description ?? '',
            color: selected.attributes.color,
            is_active: selected.attributes.is_active,
          }
          : { name: '', description: '', color: '#3b82f6', is_active: true }
      )
    }
  }, [selected, open])

  const watchColor = form.watch('color')

  const handleClose = () => {
    onOpenChange(false)
    onReset()
  }

  const handleSubmit = form.handleSubmit(async (values) => {
    await onSubmit({
      ...values,
      description: values.description?.trim() || undefined,
    })
    handleClose()
  })

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) handleClose() }}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {selected
              ? t('appointments.categories.form.edit_title')
              : t('appointments.categories.form.create_title')}
          </DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={handleSubmit} className="space-y-4 py-2">
            {/* Name */}
            <div className="space-y-2">
              <Label htmlFor="cat-name">{t('appointments.categories.form.name_label')} *</Label>
              <Input
                id="cat-name"
                placeholder={t('appointments.categories.form.name_placeholder')}
                {...form.register('name')}
                className={form.formState.errors.name ? 'border-destructive' : ''}
              />
              {form.formState.errors.name && (
                <p className="text-xs text-destructive">{form.formState.errors.name.message}</p>
              )}
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="cat-description">{t('appointments.categories.form.description_label')}</Label>
              <Textarea
                id="cat-description"
                placeholder={t('appointments.categories.form.description_placeholder')}
                rows={3}
                {...form.register('description')}
              />
            </div>

            {/* Color */}
            <div className="space-y-2">
              <Label>{t('appointments.categories.form.color_label')}</Label>
              <Controller
                control={form.control}
                name="color"
                render={({ field }) => (
                  <div className="flex items-center gap-2 flex-wrap">
                    {DEFAULT_COLORS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => field.onChange(c)}
                        className="w-7 h-7 rounded-full border-2 transition-transform hover:scale-110"
                        style={{
                          backgroundColor: c,
                          borderColor: field.value === c ? '#1d4ed8' : 'transparent',
                        }}
                        title={c}
                      />
                    ))}
                  </div>
                )}
              />
              {form.formState.errors.color && (
                <p className="text-xs text-destructive">{form.formState.errors.color.message}</p>
              )}
            </div>

            {/* Is active */}
            <Controller
              control={form.control}
              name="is_active"
              render={({ field }) => (
                <div className="flex items-center gap-3">
                  <Switch
                    id="cat-active"
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                  <Label htmlFor="cat-active" className="cursor-pointer">
                    {t('appointments.categories.form.active_label')}
                  </Label>
                </div>
              )}
            />

            <DialogFooter>
              <Button type="button" variant="outline" onClick={handleClose} disabled={isPending}>
                {t('appointments.categories.form.cancel')}
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {selected
                  ? t('appointments.categories.form.update_button')
                  : t('appointments.categories.form.create_button')}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
