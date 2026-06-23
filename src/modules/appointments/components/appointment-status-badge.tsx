'use client'

import { Badge } from '@/components/ui/badge'
import { AppointmentStatus } from '@/modules/appointments/types'
import { useTranslation } from '@/context/i18n-context'
import { cn } from '@/lib/utils'

const STATUS_CLASS: Record<AppointmentStatus, string> = {
  pending: 'bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-400',
  confirmed: 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400',
  completed: 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-400',
  cancelled: 'bg-gray-100 text-gray-700 border-gray-200 dark:bg-gray-900/30 dark:text-gray-400',
  rejected: 'bg-red-100 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-400',
  absent: 'bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-900/30 dark:text-orange-400',
}

interface AppointmentStatusBadgeProps {
  status: AppointmentStatus
  className?: string
}

export function AppointmentStatusBadge({ status, className }: AppointmentStatusBadgeProps) {
  const { t } = useTranslation()
  return (
    <Badge variant="outline" className={cn(STATUS_CLASS[status] ?? '', className)}>
      {t(`appointments.status.${status}`)}
    </Badge>
  )
}
