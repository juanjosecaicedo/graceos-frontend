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
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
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
  }, [selected, open, form])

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
        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          <FieldGroup>
            {/* Name */}
            <Controller
              name="name"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>
                    {t('appointments.categories.form.name_label')} *
                  </FieldLabel>
                  <Input
                    {...field}
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                    placeholder={t('appointments.categories.form.name_placeholder')}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            {/* Description */}
            <Controller
              name="description"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>
                    {t('appointments.categories.form.description_label')}
                  </FieldLabel>
                  <Textarea
                    {...field}
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                    placeholder={t('appointments.categories.form.description_placeholder')}
                    rows={3}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            {/* Color */}
            <Controller
              name="color"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>
                    {t('appointments.categories.form.color_label')}
                  </FieldLabel>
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
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            {/* Is active */}
            <Controller
              name="is_active"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field orientation="horizontal" data-invalid={fieldState.invalid} className="flex items-center gap-3">
                  <Switch
                    id={field.name}
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    aria-invalid={fieldState.invalid}
                  />
                  <FieldLabel htmlFor={field.name} className="cursor-pointer font-normal">
                    {t('appointments.categories.form.active_label')}
                  </FieldLabel>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </FieldGroup>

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
      </DialogContent>
    </Dialog>
  )
}
