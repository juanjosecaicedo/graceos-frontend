'use client'

import { LayoutPage } from '../../layoutPage'
import CategoriesContent from '@/modules/appointments/components/categories-content'
import { useTranslation } from '@/context/i18n-context'

export default function AppointmentCategoriesPage() {
  const { t } = useTranslation()
  return (
    <LayoutPage
      title={t('appointments.categories.title')}
      description={t('appointments.categories.description')}
      permission_view="view_appointment_categories"
      backUrl="/appointments"
      breadcrumbs={[
        { label: t('appointments.list.breadcrumb'), href: '/appointments' },
        { label: t('appointments.categories.breadcrumb') },
      ]}
    >
      <CategoriesContent />
    </LayoutPage>
  )
}
