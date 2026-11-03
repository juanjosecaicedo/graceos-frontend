'use client'

import { use } from 'react'
import { LayoutPage } from '../../layoutPage'
import { AppointmentDetailContent } from '@/modules/appointments/components/appointment-detail-content'
import { useAppointment } from '@/modules/appointments/hooks/useAppointmentsQueries'
import { Skeleton } from '@/components/ui/skeleton'
import { format } from 'date-fns'
import { es, enUS } from 'date-fns/locale'
import { useTranslation } from '@/context/i18n-context'

interface AppointmentPageProps {
  params: Promise<{ id: string }>
}

function AppointmentDetailSkeleton() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-4">
        <Skeleton className="h-64 w-full rounded-lg" />
      </div>
      <div className="space-y-4">
        <Skeleton className="h-48 w-full rounded-lg" />
        <Skeleton className="h-32 w-full rounded-lg" />
      </div>
    </div>
  )
}

function AppointmentDetailPage({ id }: { id: string }) {
  const { locale, t } = useTranslation()
  const { data, isLoading } = useAppointment(id)

  const appointment = data?.data
  const attrs = appointment?.attributes
  const dateFnsLocale = locale === 'es' ? es : enUS

  const memberName = attrs?.member?.data
    ? `${attrs.member.data.first_name} ${attrs.member.data.last_name}`
    : t('appointments.detail.default_title')

  let scheduledLabel = t('appointments.detail.default_title')
  if (attrs?.scheduled_at) {
    try {
      scheduledLabel = format(new Date(attrs.scheduled_at), "dd MMM yyyy 'a las' HH:mm", { locale: dateFnsLocale })
    } catch {}
  }

  return (
    <LayoutPage
      title={isLoading ? t('common.loading') : `${t('appointments.title')} — ${memberName}`}
      description={isLoading ? '' : scheduledLabel}
      permission_view="view_appointments"
      backUrl="/appointments"
      breadcrumbs={[
        { label: t('appointments.list.breadcrumb'), href: '/appointments' },
        { label: isLoading ? '...' : memberName },
      ]}
    >
      {isLoading ? (
        <AppointmentDetailSkeleton />
      ) : !appointment ? (
        <p className="text-muted-foreground">{t('appointments.detail.not_found')}</p>
      ) : (
        <AppointmentDetailContent appointment={appointment} />
      )}
    </LayoutPage>
  )
}

export default function AppointmentPage({ params }: AppointmentPageProps) {
  const { id } = use(params)
  return <AppointmentDetailPage id={id} />
}
