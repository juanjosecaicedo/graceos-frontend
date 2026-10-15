'use client'

import { Badge } from '@/components/ui/badge'
import { AppointmentType } from '@/modules/appointments/types'
import { MapPin, Video } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useTranslation } from '@/context/i18n-context'

interface AppointmentTypeBadgeProps {
  type: AppointmentType
  className?: string
}

export function AppointmentTypeBadge({ type, className }: AppointmentTypeBadgeProps) {
  const { t } = useTranslation()

  if (type === 'in_person') {
    return (
      <Badge variant="outline" className={cn('bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-900/30 dark:text-purple-400 gap-1', className)}>
        <MapPin className="h-3 w-3" />
        {t('appointments.form.type_in_person')}
      </Badge>
    )
  }
  return (
    <Badge variant="outline" className={cn('bg-cyan-100 text-cyan-800 border-cyan-200 dark:bg-cyan-900/30 dark:text-cyan-400 gap-1', className)}>
      <Video className="h-3 w-3" />
      {t('appointments.form.type_virtual')}
    </Badge>
  )
}
