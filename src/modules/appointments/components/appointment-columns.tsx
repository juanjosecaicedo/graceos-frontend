'use client'

import { ColumnDef } from '@tanstack/react-table'
import { AppointmentResource, AppointmentStatus } from '@/modules/appointments/types'
import { AppointmentStatusBadge } from './appointment-status-badge'
import { AppointmentTypeBadge } from './appointment-type-badge'
import { format } from 'date-fns'
import { es, enUS } from 'date-fns/locale'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'

type TFn = (key: string) => string

export function createAppointmentColumns(t: TFn, locale: string): ColumnDef<AppointmentResource>[] {
  const dateFnsLocale = locale === 'es' ? es : enUS

  return [
    {
      id: 'member',
      header: t('appointments.columns.member'),
      cell: ({ row }) => {
        const member = row.original.attributes.member?.data
        if (!member) return <span className="text-muted-foreground text-xs">—</span>
        const initials = `${member.first_name?.[0] ?? ''}${member.last_name?.[0] ?? ''}`.toUpperCase()
        const fullName = `${member.first_name} ${member.last_name}`
        return (
          <div className="flex items-center gap-2">
            <Avatar className="h-7 w-7">
              <AvatarFallback className="text-xs bg-primary/10 text-primary">{initials}</AvatarFallback>
            </Avatar>
            <div className="flex flex-col">
              <span className="text-sm font-medium leading-none">{fullName}</span>
              <span className="text-xs text-muted-foreground">{member.email}</span>
            </div>
          </div>
        )
      },
    },
    {
      id: 'category',
      header: t('appointments.columns.category'),
      cell: ({ row }) => {
        const category = row.original.attributes.category?.data?.attributes
        if (!category) return <span className="text-muted-foreground text-xs">{t('appointments.columns.no_category')}</span>
        return (
          <div className="flex items-center gap-1.5">
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{ backgroundColor: category.color }}
            />
            <span className="text-sm">{category.name}</span>
          </div>
        )
      },
    },
    {
      accessorKey: 'attributes.type',
      header: t('appointments.columns.type'),
      cell: ({ row }) => <AppointmentTypeBadge type={row.original.attributes.type} />,
    },
    {
      accessorKey: 'attributes.scheduled_at',
      header: t('appointments.columns.scheduled_at'),
      cell: ({ row }) => {
        const date = row.original.attributes.scheduled_at
        try {
          return (
            <div className="flex flex-col">
              <span className="text-sm font-medium">
                {format(new Date(date), 'dd MMM yyyy', { locale: dateFnsLocale })}
              </span>
              <span className="text-xs text-muted-foreground">
                {format(new Date(date), 'HH:mm')}
              </span>
            </div>
          )
        } catch {
          return <span className="text-xs text-muted-foreground">{date}</span>
        }
      },
    },
    {
      id: 'assignee',
      header: t('appointments.columns.assignee'),
      cell: ({ row }) => {
        const assignee = row.original.attributes.assignee?.data
        if (!assignee) return <span className="text-muted-foreground text-xs">{t('appointments.columns.unassigned')}</span>
        const initials = `${assignee.first_name?.[0] ?? ''}${assignee.last_name?.[0] ?? ''}`.toUpperCase()
        return (
          <div className="flex items-center gap-1.5">
            <Avatar className="h-6 w-6">
              <AvatarFallback className="text-xs bg-secondary">{initials}</AvatarFallback>
            </Avatar>
            <span className="text-sm">{`${assignee.first_name} ${assignee.last_name}`}</span>
          </div>
        )
      },
    },
    {
      accessorKey: 'attributes.status',
      header: t('appointments.columns.status'),
      cell: ({ row }) => (
        <AppointmentStatusBadge status={row.original.attributes.status as AppointmentStatus} />
      ),
    },
  ]
}
