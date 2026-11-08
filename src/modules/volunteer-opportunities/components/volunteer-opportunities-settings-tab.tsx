'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Loader2, Save } from 'lucide-react'
import { VolunteerOpportunitySettings } from '@/modules/volunteer-opportunities/types'
import { useVolunteerOpportunitySettings } from '../hooks/useVolunteerOpportunities'
import { useVolunteerOpportunitySettingsMutation } from '../hooks/useVolunteerOpportunitySettingsMutation'
import { PermissionGuard } from '@/components/auth/permission-guard'
import { PERMISSIONS } from '@/lib/permissions'
import { useTranslation } from '@/context/i18n-context'
import { VolunteerOpportunitiesSettingsToggles } from './volunteer-opportunities-settings-toggles'

const DEFAULT_SETTINGS: VolunteerOpportunitySettings = {
  volunteering_enabled: true, enforce_capacity: true, allow_waitlist: false, require_approval: false,
  allow_multiple_active_per_member: true, allow_self_withdrawal: true, withdrawal_notice_hours: 24,
  reminder_days_before_start: 2, auto_close_after_end_date: true, notify_coordinator_on_enrollment: true,
}

export function VolunteerOpportunitiesSettingsTab() {
  const { t } = useTranslation()
  const { data, isLoading } = useVolunteerOpportunitySettings()
  const { updateSettings } = useVolunteerOpportunitySettingsMutation()
  const [settings, setSettings] = useState<VolunteerOpportunitySettings>(DEFAULT_SETTINGS)

  const [prevData, setPrevData] = useState(data)
  if (data && data !== prevData) { setPrevData(data); setSettings(data) }

  const set = <K extends keyof VolunteerOpportunitySettings>(k: K, v: VolunteerOpportunitySettings[K]) =>
    setSettings((prev) => ({ ...prev, [k]: v }))

  if (isLoading) {
    return <div className="flex items-center justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('volunteering.settings.title')}</CardTitle>
        <CardDescription>{t('volunteering.settings.description')}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <VolunteerOpportunitiesSettingsToggles settings={settings} onUpdate={set} />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="space-y-2">
            <Label htmlFor="withdrawal_notice_hours">{t('volunteering.settings.withdrawal_notice_hours_label')}</Label>
            <Input id="withdrawal_notice_hours" type="number" min={0} value={settings.withdrawal_notice_hours} onChange={(e) => set('withdrawal_notice_hours', Number(e.target.value))} />
            <p className="text-xs text-muted-foreground">{t('volunteering.settings.withdrawal_notice_hours_desc')}</p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="reminder_days_before_start">{t('volunteering.settings.reminder_days_before_start_label')}</Label>
            <Input id="reminder_days_before_start" type="number" min={0} value={settings.reminder_days_before_start} onChange={(e) => set('reminder_days_before_start', Number(e.target.value))} />
            <p className="text-xs text-muted-foreground">{t('volunteering.settings.reminder_days_before_start_desc')}</p>
          </div>
        </div>
        <PermissionGuard permissions={[PERMISSIONS.VOLUNTEER_OPPORTUNITIES.EDIT]}>
          <div className="pt-2 flex justify-end">
            <Button onClick={() => updateSettings.mutateAsync(settings)} disabled={updateSettings.isPending}>
              {updateSettings.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
              {t('volunteering.settings.save_button')}
            </Button>
          </div>
        </PermissionGuard>
      </CardContent>
    </Card>
  )
}
