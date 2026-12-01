'use client'

import { useRouter } from 'next/navigation'
import { LayoutPage } from '../../layoutPage'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { AppointmentForm } from '@/modules/appointments/components/appointment-form'
import { useAppointmentsMutations } from '@/modules/appointments/hooks/useAppointmentsMutations'
import { useTranslation } from '@/context/i18n-context'

export default function NewAppointmentPage() {
  const router = useRouter()
  const { locale, t } = useTranslation()
  const { create } = useAppointmentsMutations()

  return (
    <LayoutPage
      title={t('appointments.new.title')}
      description={t('appointments.new.description')}
      permission_view="create_appointments"
      backUrl={`/${locale}/appointments`}
      breadcrumbs={[
        { label: t('appointments.list.breadcrumb'), href: '/appointments' },
        { label: t('appointments.new.breadcrumb') },
      ]}
    >
      <Card>
        <CardHeader>
          <CardTitle>{t('appointments.new.card_title')}</CardTitle>
        </CardHeader>
        <CardContent>
          <AppointmentForm
            isPending={create.isPending}
            onCancel={() => router.push(`/${locale}/appointments`)}
            onSubmit={async (data) => {
              await create.mutateAsync(data)
              router.push(`/${locale}/appointments`)
            }}
          />
        </CardContent>
      </Card>
    </LayoutPage>
  )
}
