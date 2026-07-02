'use client'

import { useMemo } from 'react'
import { useForm, useWatch, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Form } from '@/components/ui/form'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Loader2, MapPin, Video } from 'lucide-react'
import MemberComboboxField from '@/components/Member'
import { useAppointmentCategories, useAvailableAssignees } from '../hooks/useAppointmentsQueries'
import { CreateAppointmentData, AppointmentResource } from '@/modules/appointments/types'
import { useTranslation } from '@/context/i18n-context'
import { createAppointmentSchema, AppointmentFormValues } from '@/modules/appointments/validations'

interface AppointmentFormProps {
  initialData?: AppointmentResource
  onSubmit: (data: CreateAppointmentData) => Promise<void>
  onCancel: () => void
  isPending: boolean
}

export function AppointmentForm({ initialData, onSubmit, onCancel, isPending }: AppointmentFormProps) {
  const attrs = initialData?.attributes
  const { t } = useTranslation()

  const schema = useMemo(() => createAppointmentSchema(t), [t])

  const form = useForm<AppointmentFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      member_id: attrs?.member_id ?? 0,
      type: attrs?.type ?? 'in_person',
      scheduled_at: attrs?.scheduled_at?.replace(' ', 'T').slice(0, 16) ?? '',
      notes: attrs?.notes ?? '',
      location: attrs?.location ?? '',
      meeting_link: attrs?.meeting_link ?? '',
      appointment_category_id: attrs?.appointment_category_id ?? undefined,
      assignee_id: attrs?.assignee_id ?? undefined,
    },
  })

  const watchType = useWatch({ control: form.control, name: 'type' })

  const { data: categoriesData, isLoading: categoriesLoading } = useAppointmentCategories({})
  const { data: assigneesData, isLoading: assigneesLoading } = useAvailableAssignees()

  const handleSubmit = form.handleSubmit(async (values) => {
    const payload: CreateAppointmentData = {
      ...values,
      scheduled_at: values.scheduled_at.replace('T', ' ') + ':00',
      location: values.type === 'in_person' ? values.location : undefined,
      meeting_link: values.type === 'virtual' ? values.meeting_link : undefined,
      notes: values.notes?.trim() || undefined,
    }
    await onSubmit(payload)
  })

  return (
    <Form {...form}>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Member */}
          <div className="space-y-2 md:col-span-2">
            <Label>{t('appointments.form.member_label')} *</Label>
            <Controller
              control={form.control}
              name="member_id"
              render={({ field }) => (
                <MemberComboboxField
                  type="openField"
                  value={field.value || null}
                  onChange={(id) => field.onChange(id ?? 0)}
                  placeholder={t('appointments.form.member_placeholder')}
                />
              )}
            />
            {form.formState.errors.member_id && (
              <p className="text-xs text-destructive">{form.formState.errors.member_id.message}</p>
            )}
          </div>

          {/* Category */}
          <div className="space-y-2">
            <Label>{t('appointments.form.category_label')}</Label>
            <Controller
              control={form.control}
              name="appointment_category_id"
              render={({ field }) => (
                <Select
                  value={field.value ? String(field.value) : 'none'}
                  onValueChange={(v) => field.onChange(v === 'none' ? undefined : Number(v))}
                  disabled={categoriesLoading}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={t('appointments.form.category_none')} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">{t('appointments.form.category_none')}</SelectItem>
                    {categoriesData?.data.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>
                        <div className="flex items-center gap-2">
                          <span
                            className="w-2.5 h-2.5 rounded-full"
                            style={{ backgroundColor: cat.attributes.color }}
                          />
                          {cat.attributes.name}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          {/* Assignee */}
          <div className="space-y-2">
            <Label>{t('appointments.form.assignee_optional')}</Label>
            <Controller
              control={form.control}
              name="assignee_id"
              render={({ field }) => (
                <Select
                  value={field.value ? String(field.value) : 'none'}
                  onValueChange={(v) => field.onChange(v === 'none' ? undefined : Number(v))}
                  disabled={assigneesLoading}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={t('appointments.form.assignee_none')} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">{t('appointments.form.assignee_none')}</SelectItem>
                    {assigneesData?.data.map((a) => (
                      <SelectItem key={a.id} value={String(a.id)}>
                        {`${a.first_name} ${a.last_name}`}
                        {a.is_pastor && (
                          <span className="ml-1 text-xs text-muted-foreground">(Pastor)</span>
                        )}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          {/* Type */}
          <div className="space-y-2 md:col-span-2">
            <Label>{t('appointments.form.type_label')} *</Label>
            <Controller
              control={form.control}
              name="type"
              render={({ field }) => (
                <RadioGroup
                  value={field.value}
                  onValueChange={field.onChange}
                  className="flex gap-4"
                >
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="in_person" id="type-in-person" />
                    <Label
                      htmlFor="type-in-person"
                      className="flex items-center gap-1.5 cursor-pointer font-normal"
                    >
                      <MapPin className="h-4 w-4 text-purple-500" />
                      {t('appointments.form.type_in_person')}
                    </Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <RadioGroupItem value="virtual" id="type-virtual" />
                    <Label
                      htmlFor="type-virtual"
                      className="flex items-center gap-1.5 cursor-pointer font-normal"
                    >
                      <Video className="h-4 w-4 text-cyan-500" />
                      {t('appointments.form.type_virtual')}
                    </Label>
                  </div>
                </RadioGroup>
              )}
            />
          </div>

          {/* Scheduled at */}
          <div className="space-y-2">
            <Label htmlFor="scheduled_at">{t('appointments.form.scheduled_at_label')} *</Label>
            <Input
              id="scheduled_at"
              type="datetime-local"
              {...form.register('scheduled_at')}
              className={form.formState.errors.scheduled_at ? 'border-destructive' : ''}
            />
            {form.formState.errors.scheduled_at && (
              <p className="text-xs text-destructive">{form.formState.errors.scheduled_at.message}</p>
            )}
          </div>

          {/* Location (in_person) */}
          {watchType === 'in_person' && (
            <div className="space-y-2">
              <Label htmlFor="location">{t('appointments.form.location_label')} *</Label>
              <Input
                id="location"
                placeholder={t('appointments.form.location_placeholder')}
                {...form.register('location')}
                className={form.formState.errors.location ? 'border-destructive' : ''}
              />
              {form.formState.errors.location && (
                <p className="text-xs text-destructive">{form.formState.errors.location.message}</p>
              )}
            </div>
          )}

          {/* Meeting link (virtual) */}
          {watchType === 'virtual' && (
            <div className="space-y-2">
              <Label htmlFor="meeting_link">{t('appointments.form.meeting_link_label')} *</Label>
              <Input
                id="meeting_link"
                type="url"
                placeholder={t('appointments.form.meeting_link_placeholder')}
                {...form.register('meeting_link')}
                className={form.formState.errors.meeting_link ? 'border-destructive' : ''}
              />
              {form.formState.errors.meeting_link && (
                <p className="text-xs text-destructive">{form.formState.errors.meeting_link.message}</p>
              )}
            </div>
          )}

          {/* Notes */}
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="notes">{t('appointments.form.notes_label')}</Label>
            <Textarea
              id="notes"
              placeholder={t('appointments.form.notes_placeholder')}
              rows={4}
              {...form.register('notes')}
            />
          </div>
        </div>

        <div className="flex gap-3 justify-end pt-2">
          <Button type="button" variant="outline" onClick={onCancel} disabled={isPending}>
            {t('appointments.form.cancel')}
          </Button>
          <Button type="submit" disabled={isPending}>
            {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {initialData
              ? t('appointments.form.update_button')
              : t('appointments.form.create_button')}
          </Button>
        </div>
      </form>
    </Form>
  )
}
