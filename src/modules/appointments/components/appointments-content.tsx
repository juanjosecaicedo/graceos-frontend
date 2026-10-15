'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { PermissionGuard, usePermissions } from '@/components/auth/permission-guard'
import { DataTable, DataTableFilter } from '@/components/data-table'
import { Button } from '@/components/ui/button'
import { Plus, UserCheck, CheckCircle, XCircle, UserX, Eye, Video } from 'lucide-react'
import { handleGenericFilterChange } from '@/lib/utils'
import { AppointmentFilters, AppointmentResource, AppointmentStatus, AppointmentType } from '@/modules/appointments/types'
import { useAppointments } from '../hooks/useAppointmentsQueries'
import { useAppointmentsMutations } from '../hooks/useAppointmentsMutations'
import { createAppointmentColumns } from './appointment-columns'
import { AssignModal } from './assign-modal'
import { RejectModal } from './reject-modal'
import { AbsentModal } from './absent-modal'
import { MeetingLinkModal } from './meeting-link-modal'
import { useTranslation } from '@/context/i18n-context'

export default function AppointmentsContent() {
  const router = useRouter()
  const { locale, t } = useTranslation()
  const { hasPermission } = usePermissions()

  const canEdit = hasPermission('edit_appointments')
  const canDelete = hasPermission('delete_appointments')

  const STATUS_OPTIONS = useMemo(() => [
    { label: t('appointments.filters.all'), value: 'all' },
    { label: t('appointments.status.pending'), value: 'pending' },
    { label: t('appointments.status.confirmed'), value: 'confirmed' },
    { label: t('appointments.status.completed'), value: 'completed' },
    { label: t('appointments.status.cancelled'), value: 'cancelled' },
    { label: t('appointments.status.rejected'), value: 'rejected' },
    { label: t('appointments.status.absent'), value: 'absent' },
  ], [t])

  const TYPE_OPTIONS = useMemo(() => [
    { label: t('appointments.filters.all'), value: 'all' },
    { label: t('appointments.form.type_in_person'), value: 'in_person' },
    { label: t('appointments.form.type_virtual'), value: 'virtual' },
  ], [t])

  const columns = useMemo(() => createAppointmentColumns(t, locale), [t, locale])

  const [filtersData, setFiltersData] = useState<AppointmentFilters>({
    page: 1,
    perPage: 15,
    sort_by: 'scheduled_at',
    sort_order: 'desc',
  })

  const [selectedAppointment, setSelectedAppointment] = useState<AppointmentResource | null>(null)
  const [assignOpen, setAssignOpen] = useState(false)
  const [rejectOpen, setRejectOpen] = useState(false)
  const [absentOpen, setAbsentOpen] = useState(false)
  const [meetingLinkOpen, setMeetingLinkOpen] = useState(false)

  const { data, isLoading, refetch } = useAppointments(filtersData)
  const appointments = useMemo(() => data?.data ?? [], [data])
  const pagination = useMemo(
    () => ({
      page: data?.meta?.current_page ?? 1,
      pageSize: data?.meta?.per_page ?? 15,
      total: data?.meta?.total ?? 0,
    }),
    [data]
  )

  const { assign, confirm, reject, markAbsent, updateMeetingLink, destroy } = useAppointmentsMutations()

  const filters: DataTableFilter[] = [
    {
      key: 'status',
      label: t('appointments.filters.status_label'),
      value: filtersData.status ?? 'all',
      onChange: (value) => handleGenericFilterChange('status', value === 'all' ? undefined : value as AppointmentStatus, setFiltersData),
      options: STATUS_OPTIONS,
    },
    {
      key: 'type',
      label: t('appointments.filters.type_label'),
      value: filtersData.type ?? 'all',
      onChange: (value) => handleGenericFilterChange('type', value === 'all' ? undefined : value as AppointmentType, setFiltersData),
      options: TYPE_OPTIONS,
    },
  ]

  const getRowActions = (appointment: AppointmentResource) => {
    const status = appointment.attributes.status as AppointmentStatus
    const isReadOnly = ['completed', 'cancelled', 'rejected'].includes(status)

    return (
      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="sm"
          onClick={(e) => {
            e.stopPropagation()
            router.push(`/${locale}/appointments/${appointment.id}`)
          }}
          title={t('appointments.list.action_view')}
        >
          <Eye className="h-4 w-4" />
        </Button>
        {!isReadOnly && canEdit && (
          <>
            {appointment.attributes.type === 'virtual' && (
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation()
                  setSelectedAppointment(appointment)
                  setMeetingLinkOpen(true)
                }}
                title={t('appointments.list.action_meeting_link') || 'Asignar enlace virtual'}
              >
                <Video className="h-4 w-4 text-purple-500" />
              </Button>
            )}
            {status === 'pending' && (
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation()
                  setSelectedAppointment(appointment)
                  setAssignOpen(true)
                }}
                title={t('appointments.list.action_assign')}
              >
                <UserCheck className="h-4 w-4 text-blue-500" />
              </Button>
            )}
            {status === 'pending' && (
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation()
                  confirm.mutate(appointment.id)
                }}
                title={t('appointments.list.action_confirm')}
              >
                <CheckCircle className="h-4 w-4 text-green-500" />
              </Button>
            )}
            {(['pending', 'confirmed'] as AppointmentStatus[]).includes(status) && (
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation()
                  setSelectedAppointment(appointment)
                  setRejectOpen(true)
                }}
                title={t('appointments.list.action_reject')}
              >
                <XCircle className="h-4 w-4 text-red-500" />
              </Button>
            )}
            {status === 'confirmed' && (
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation()
                  setSelectedAppointment(appointment)
                  setAbsentOpen(true)
                }}
                title={t('appointments.list.action_absent')}
              >
                <UserX className="h-4 w-4 text-orange-500" />
              </Button>
            )}
          </>
        )}
      </div>
    )
  }

  return (
    <>
      <DataTable
        columns={columns}
        data={appointments}
        searchKey="attributes.member.data.first_name"
        searchPlaceholder={t('appointments.filters.search_placeholder')}
        filters={filters}
        loading={isLoading}
        onDelete={canDelete ? (id) => destroy.mutate(id) : undefined}
        onRefresh={refetch}
        onRowClick={(row) => router.push(`/${locale}/appointments/${row.id}`)}
        pagination={{
          ...pagination,
          onPageChange: (page) => handleGenericFilterChange('page', page, setFiltersData),
          onPageSizeChange: (pageSize) => handleGenericFilterChange('perPage', pageSize, setFiltersData),
        }}
        toolbar={
          <div className="flex items-center gap-2">
            <PermissionGuard permissions={['view_appointment_categories']}>
              <Button variant="outline" onClick={() => router.push(`/${locale}/appointments/categories`)} size="sm">
                {t('appointments.list.categories_button')}
              </Button>
            </PermissionGuard>
            <PermissionGuard permissions={['create_appointments']}>
              <Button onClick={() => router.push(`/${locale}/appointments/new`)} size="sm">
                <Plus className="h-4 w-4 mr-1" />
                {t('appointments.list.new_button')}
              </Button>
            </PermissionGuard>
          </div>
        }
        actions={canEdit ? getRowActions : undefined}
        enableSorting={true}
        showConfirmOnDelete={true}
        deleteConfirmTitle={t('appointments.list.delete_title')}
        deleteConfirmDescription={t('appointments.list.delete_description')}
        emptyMessage={t('appointments.list.empty')}
      />

      {selectedAppointment && (
        <>
          <AssignModal
            open={assignOpen}
            onOpenChange={setAssignOpen}
            isPending={assign.isPending}
            church_id={selectedAppointment.attributes.church_id}
            onConfirm={async (assignee_id) => {
              await assign.mutateAsync({ id: selectedAppointment.id, assignee_id })
            }}
          />
          <RejectModal
            open={rejectOpen}
            onOpenChange={setRejectOpen}
            isPending={reject.isPending}
            onConfirm={async (reason) => {
              await reject.mutateAsync({ id: selectedAppointment.id, reason })
            }}
          />
          <AbsentModal
            open={absentOpen}
            onOpenChange={setAbsentOpen}
            isPending={markAbsent.isPending}
            onConfirm={async (reason) => {
              await markAbsent.mutateAsync({ id: selectedAppointment.id, reason })
            }}
          />
          <MeetingLinkModal
            open={meetingLinkOpen}
            onOpenChange={setMeetingLinkOpen}
            initialValue={selectedAppointment.attributes.meeting_link}
            isPending={updateMeetingLink.isPending}
            onConfirm={async (meeting_link) => {
              await updateMeetingLink.mutateAsync({ id: selectedAppointment.id, meeting_link })
            }}
          />
        </>
      )}
    </>
  )
}
