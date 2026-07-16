'use client'

import Link from 'next/link'
import { AlertTriangle, Clock, ChevronRight } from 'lucide-react'
import { format } from 'date-fns'
import { es, enUS } from 'date-fns/locale'
import { useAuth } from '@/context/auth-context'
import { useTranslation } from '@/context/i18n-context'
import { useAppointments } from '@/modules/appointments/hooks/useAppointmentsQueries'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'

interface Props {
  church: string | number | undefined
}

export default function PendingAppointmentsAlert({ church }: Props) {
  const { hasPermission } = useAuth()
  const { locale, t } = useTranslation()
  const dateFnsLocale = locale === 'es' ? es : enUS
  const church_id = church as number

  const canView = hasPermission('view_appointments')

  const { data, isLoading } = useAppointments(
    { status: 'pending', perPage: 5, sort_by: 'scheduled_at', sort_order: 'asc', church_id },
    { enabled: canView }
  )

  if (!canView) return null

  if (isLoading) {
    return (
      <div className="rounded-lg border border-amber-300 bg-amber-50 shadow-sm dark:border-amber-800 dark:bg-amber-950/30">
        <div className="flex items-center gap-2 border-b border-amber-200 px-4 py-3 dark:border-amber-800">
          <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
          <Skeleton className="h-5 w-40 bg-amber-200/70 dark:bg-amber-800/50" />
          <Skeleton className="ml-auto h-5 w-20 rounded-full bg-amber-200/70 dark:bg-amber-800/50" />
        </div>
        <ul className="divide-y divide-amber-200 dark:divide-amber-800">
          {Array.from({ length: 3 }).map((_, index) => (
            <li key={index} className="flex items-center gap-3 px-4 py-3">
              <Skeleton className="h-8 w-8 shrink-0 rounded-full bg-amber-200/70 dark:bg-amber-800/50" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-3.5 w-32 bg-amber-200/70 dark:bg-amber-800/50" />
                <Skeleton className="h-3 w-24 bg-amber-200/70 dark:bg-amber-800/50" />
              </div>
            </li>
          ))}
        </ul>
      </div>
    )
  }

  if (!data?.data?.length) return null

  const appointments = data.data
  const total = data.meta?.total ?? appointments.length

  return (
    <div className="rounded-lg border border-amber-300 bg-amber-50 shadow-sm dark:border-amber-800 dark:bg-amber-950/30">
      <div className="flex items-center gap-2 border-b border-amber-200 px-4 py-3 dark:border-amber-800">
        <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
        <h2 className="font-semibold text-amber-900 dark:text-amber-300">
          {t('dashboard.pending_appointments.title')}
        </h2>
        <Badge
          variant="outline"
          className="ml-auto border-amber-400 text-amber-800 dark:border-amber-700 dark:text-amber-300"
        >
          {t('dashboard.pending_appointments.count', { count: total })}
        </Badge>
      </div>

      <ul className="divide-y divide-amber-200 dark:divide-amber-800">
        {appointments.map((appointment) => {
          const attrs = appointment.attributes
          const member = attrs.member?.data
          const fullName = member
            ? `${member.first_name} ${member.last_name}`
            : t('appointments.columns.unassigned')
          const initials = member
            ? `${member.first_name?.[0] ?? ''}${member.last_name?.[0] ?? ''}`.toUpperCase()
            : '?'

          return (
            <li key={appointment.id}>
              <Link
                href={`/appointments/${appointment.id}`}
                className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-amber-100/60 dark:hover:bg-amber-900/30"
              >
                <Avatar className="h-8 w-8 shrink-0">
                  <AvatarFallback className="bg-amber-200 text-xs text-amber-900 dark:bg-amber-800 dark:text-amber-200">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium leading-none">{fullName}</p>
                  <p className="mt-1 flex items-center gap-1 text-xs text-amber-700 dark:text-amber-400">
                    <Clock className="h-3 w-3" />
                    {format(new Date(attrs.scheduled_at), 'dd MMM yyyy · HH:mm', { locale: dateFnsLocale })}
                  </p>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-amber-500" />
              </Link>
            </li>
          )
        })}
      </ul>

      {total > appointments.length && (
        <div className="border-t border-amber-200 px-4 py-2 text-right dark:border-amber-800">
          <Link
            href="/appointments"
            className="text-xs font-medium text-amber-800 hover:underline dark:text-amber-300"
          >
            {t('dashboard.pending_appointments.view_all')}
          </Link>
        </div>
      )}
    </div>
  )
}
