'use client'

import { LayoutPage } from '../layoutPage'
import AppointmentsContent from '@/modules/appointments/components/appointments-content'
import { useTranslation } from '@/context/i18n-context'

export default function AppointmentsPage() {
  const { t } = useTranslation()
  return (
    <LayoutPage
      title={t('appointments.title')}
      description={t('appointments.description')}
      permission_view="view_appointments"
      breadcrumbs={[{ label: t('appointments.list.breadcrumb'), href: '/appointments' }]}
    >
      <AppointmentsContent />
    </LayoutPage>
  )
}
