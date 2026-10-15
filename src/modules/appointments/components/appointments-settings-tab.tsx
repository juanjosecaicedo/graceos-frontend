'use client'

import { useMemo, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Checkbox } from '@/components/ui/checkbox'
import { Loader2, Save } from 'lucide-react'
import { AppointmentSettings } from '@/modules/appointments/types'
import { useAppointmentSettings } from '../hooks/useAppointmentsQueries'
import { useAppointmentSettingsMutation } from '../hooks/useAppointmentsMutations'
import { useTranslation } from '@/context/i18n-context'

const DEFAULT_SETTINGS: AppointmentSettings = {
  appointments_enabled: true,
  min_advance_hours: 2,
  max_advance_days: 30,
  allowed_weekdays: [1, 2, 3, 4, 5],
  max_appointments_per_day_per_member: 1,
  require_confirmation: true,
  cancellation_hours: 24,
  reminder_hours: 24,
}

export function AppointmentsSettingsTab() {
  const { t } = useTranslation()
  const { data, isLoading } = useAppointmentSettings()
  const { updateSettings } = useAppointmentSettingsMutation()
  const [settings, setSettings] = useState<AppointmentSettings>(DEFAULT_SETTINGS)

  const WEEKDAYS = useMemo(() => [
    { value: 0, label: t('appointments.settings.weekdays.0') },
    { value: 1, label: t('appointments.settings.weekdays.1') },
    { value: 2, label: t('appointments.settings.weekdays.2') },
    { value: 3, label: t('appointments.settings.weekdays.3') },
    { value: 4, label: t('appointments.settings.weekdays.4') },
    { value: 5, label: t('appointments.settings.weekdays.5') },
    { value: 6, label: t('appointments.settings.weekdays.6') },
  ], [t])

  const [prevData, setPrevData] = useState(data)
  if (data && data !== prevData) {
    setPrevData(data)
    setSettings(data)
  }

  const set = <K extends keyof AppointmentSettings>(key: K, value: AppointmentSettings[K]) =>
    setSettings((prev) => ({ ...prev, [key]: value }))

  const toggleWeekday = (day: number) => {
    const current = settings.allowed_weekdays
    const next = current.includes(day)
      ? current.filter((d) => d !== day)
      : [...current, day].sort((a, b) => a - b)
    set('allowed_weekdays', next)
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('appointments.settings.title')}</CardTitle>
        <CardDescription>{t('appointments.settings.description')}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Module enabled */}
        <div className="flex items-center justify-between">
          <div>
            <Label className="text-sm font-medium">{t('appointments.settings.enabled_label')}</Label>
            <p className="text-xs text-muted-foreground mt-0.5">
              {t('appointments.settings.enabled_desc')}
            </p>
          </div>
          <Switch
            checked={settings.appointments_enabled}
            onCheckedChange={(v) => set('appointments_enabled', v)}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="space-y-2">
            <Label htmlFor="min_advance_hours">
              {t('appointments.settings.min_advance_hours_label')}
            </Label>
            <Input
              id="min_advance_hours"
              type="number"
              min={0}
              value={settings.min_advance_hours}
              onChange={(e) => set('min_advance_hours', Number(e.target.value))}
            />
            <p className="text-xs text-muted-foreground">
              {t('appointments.settings.min_advance_hours_desc')}
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="max_advance_days">
              {t('appointments.settings.max_advance_days_label')}
            </Label>
            <Input
              id="max_advance_days"
              type="number"
              min={1}
              value={settings.max_advance_days}
              onChange={(e) => set('max_advance_days', Number(e.target.value))}
            />
            <p className="text-xs text-muted-foreground">
              {t('appointments.settings.max_advance_days_desc')}
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="max_per_day">
              {t('appointments.settings.max_per_day_label')}
            </Label>
            <Input
              id="max_per_day"
              type="number"
              min={1}
              value={settings.max_appointments_per_day_per_member}
              onChange={(e) => set('max_appointments_per_day_per_member', Number(e.target.value))}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="cancellation_hours">
              {t('appointments.settings.cancellation_hours_label')}
            </Label>
            <Input
              id="cancellation_hours"
              type="number"
              min={0}
              value={settings.cancellation_hours}
              onChange={(e) => set('cancellation_hours', Number(e.target.value))}
            />
            <p className="text-xs text-muted-foreground">
              {t('appointments.settings.cancellation_hours_desc')}
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="reminder_hours">
              {t('appointments.settings.reminder_hours_label')}
            </Label>
            <Input
              id="reminder_hours"
              type="number"
              min={0}
              value={settings.reminder_hours}
              onChange={(e) => set('reminder_hours', Number(e.target.value))}
            />
          </div>
        </div>

        {/* Allowed weekdays */}
        <div className="space-y-3">
          <Label>{t('appointments.settings.allowed_weekdays_label')}</Label>
          <div className="flex gap-3 flex-wrap">
            {WEEKDAYS.map((day) => (
              <div key={day.value} className="flex items-center gap-2">
                <Checkbox
                  id={`day-${day.value}`}
                  checked={settings.allowed_weekdays.includes(day.value)}
                  onCheckedChange={() => toggleWeekday(day.value)}
                />
                <Label htmlFor={`day-${day.value}`} className="cursor-pointer font-normal">
                  {day.label}
                </Label>
              </div>
            ))}
          </div>
        </div>

        {/* Require confirmation */}
        <div className="flex items-center justify-between">
          <div>
            <Label className="text-sm font-medium">
              {t('appointments.settings.require_confirmation_label')}
            </Label>
            <p className="text-xs text-muted-foreground mt-0.5">
              {t('appointments.settings.require_confirmation_desc')}
            </p>
          </div>
          <Switch
            checked={settings.require_confirmation}
            onCheckedChange={(v) => set('require_confirmation', v)}
          />
        </div>

        <div className="pt-2 flex justify-end">
          <Button onClick={() => updateSettings.mutateAsync(settings)} disabled={updateSettings.isPending}>
            {updateSettings.isPending ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Save className="mr-2 h-4 w-4" />
            )}
            {t('appointments.settings.save_button')}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
