'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import {
  UserCheck,
  CheckCircle,
  XCircle,
  UserX,
  Trash2,
  Edit,
  MapPin,
  Video,
  Calendar,
  User,
  Tag,
  FileText,
  Link as LinkIcon,
  Clock,
} from 'lucide-react'
import { format } from 'date-fns'
import { es, enUS } from 'date-fns/locale'
import { usePermissions } from '@/components/auth/permission-guard'
import { AppointmentResource, AppointmentStatus } from '@/modules/appointments/types'
import { useAppointmentsMutations } from '../hooks/useAppointmentsMutations'
import { AppointmentStatusBadge } from './appointment-status-badge'
import { AppointmentTypeBadge } from './appointment-type-badge'
import { AssignModal } from './assign-modal'
import { RejectModal } from './reject-modal'
import { AbsentModal } from './absent-modal'
import { MeetingLinkModal } from './meeting-link-modal'
import { AppointmentForm } from './appointment-form'
import { useTranslation } from '@/context/i18n-context'

interface AppointmentDetailContentProps {
  appointment: AppointmentResource
}

export function AppointmentDetailContent({ appointment }: AppointmentDetailContentProps) {
  const router = useRouter()
  const { locale, t } = useTranslation()
  const { hasPermission } = usePermissions()
  const canEdit = hasPermission('edit_appointments')
  const canDelete = hasPermission('delete_appointments')

  const [isEditing, setIsEditing] = useState(false)
  const [assignOpen, setAssignOpen] = useState(false)
  const [rejectOpen, setRejectOpen] = useState(false)
  const [absentOpen, setAbsentOpen] = useState(false)
  const [meetingLinkOpen, setMeetingLinkOpen] = useState(false)

  const { update, destroy, assign, confirm, reject, markAbsent, updateMeetingLink } = useAppointmentsMutations()

  const dateFnsLocale = locale === 'es' ? es : enUS

  const formatDate = (value: string | null | undefined): string => {
    if (!value) return '—'
    try {
      return format(new Date(value), "dd 'de' MMMM yyyy, HH:mm", { locale: dateFnsLocale })
    } catch {
      return value
    }
  }

  const attrs = appointment.attributes
  const status = attrs.status as AppointmentStatus
  const isReadOnly = ['completed', 'cancelled', 'rejected'].includes(status)

  const handleDelete = async () => {
    await destroy.mutateAsync(appointment.id)
    router.push(`/${locale}/appointments`)
  }

  if (isEditing) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{t('appointments.detail.card_edit_title')}</CardTitle>
        </CardHeader>
        <CardContent>
          <AppointmentForm
            initialData={appointment}
            isPending={update.isPending}
            onCancel={() => setIsEditing(false)}
            onSubmit={async (data) => {
              await update.mutateAsync({ id: appointment.id, ...data })
              setIsEditing(false)
            }}
          />
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-6">
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <AppointmentStatusBadge status={status} />
                <AppointmentTypeBadge type={attrs.type} />
              </div>
              {!isReadOnly && canEdit && (
                <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
                  <Edit className="h-4 w-4 mr-1" />
                  {t('appointments.detail.edit_button')}
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <User className="h-3 w-3" /> {t('appointments.detail.member_label')}
                </p>
                {attrs.member?.data ? (
                  <div>
                    <p className="font-medium">{`${attrs.member.data.first_name} ${attrs.member.data.last_name}`}</p>
                    <p className="text-sm text-muted-foreground">{attrs.member.data.email}</p>
                    {attrs.member.data.phone && (
                      <p className="text-sm text-muted-foreground">{attrs.member.data.phone}</p>
                    )}
                  </div>
                ) : (
                  <p className="text-muted-foreground">—</p>
                )}
              </div>

              <div className="space-y-1">
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <UserCheck className="h-3 w-3" /> {t('appointments.detail.assignee_label')}
                </p>
                {attrs.assignee?.data ? (
                  <div>
                    <p className="font-medium">{`${attrs.assignee.data.first_name} ${attrs.assignee.data.last_name}`}</p>
                    <p className="text-sm text-muted-foreground">{attrs.assignee.data.email}</p>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">{t('appointments.detail.unassigned')}</p>
                )}
              </div>

              <div className="space-y-1">
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <Calendar className="h-3 w-3" /> {t('appointments.detail.scheduled_at_label')}
                </p>
                <p className="font-medium">{formatDate(attrs.scheduled_at)}</p>
              </div>

              <div className="space-y-1">
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <Tag className="h-3 w-3" /> {t('appointments.detail.category_label')}
                </p>
                {attrs.category?.data ? (
                  <div className="flex items-center gap-2">
                    <span
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: attrs.category.data.attributes.color }}
                    />
                    <span className="font-medium">{attrs.category.data.attributes.name}</span>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">{t('appointments.detail.no_category')}</p>
                )}
              </div>

              {attrs.location && (
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <MapPin className="h-3 w-3" /> {t('appointments.detail.location_label')}
                  </p>
                  <p className="font-medium">{attrs.location}</p>
                </div>
              )}

              {attrs.type === 'virtual' && (
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <Video className="h-3 w-3" /> {t('appointments.detail.meeting_link_label')}
                  </p>
                  {attrs.meeting_link ? (
                    <div className="flex items-center gap-2">
                      <a
                        href={attrs.meeting_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary hover:underline text-sm flex items-center gap-1 font-medium"
                      >
                        <LinkIcon className="h-3 w-3" />
                        {t('appointments.detail.open_link')}
                      </a>
                      {!isReadOnly && canEdit && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => setMeetingLinkOpen(true)}
                          title={t('appointments.detail.action_meeting_link')}
                        >
                          <Edit className="h-3 w-3" />
                        </Button>
                      )}
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-amber-600 dark:text-amber-400 font-medium">
                        Sin enlace asignado
                      </span>
                      {!isReadOnly && canEdit && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-7 text-xs px-2"
                          onClick={() => setMeetingLinkOpen(true)}
                        >
                          Asignar
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {attrs.notes && (
              <>
                <Separator />
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <FileText className="h-3 w-3" /> {t('appointments.detail.notes_label')}
                  </p>
                  <p className="text-sm whitespace-pre-wrap">{attrs.notes}</p>
                </div>
              </>
            )}

            {(attrs.rejection_reason || attrs.absence_reason) && (
              <>
                <Separator />
                {attrs.rejection_reason && (
                  <div className="space-y-1 p-3 bg-red-50 dark:bg-red-900/10 rounded-md border border-red-100">
                    <p className="text-xs font-medium text-red-600">
                      {t('appointments.detail.rejection_reason_label')}
                    </p>
                    <p className="text-sm">{attrs.rejection_reason}</p>
                  </div>
                )}
                {attrs.absence_reason && (
                  <div className="space-y-1 p-3 bg-orange-50 dark:bg-orange-900/10 rounded-md border border-orange-100">
                    <p className="text-xs font-medium text-orange-600">
                      {t('appointments.detail.absence_reason_label')}
                    </p>
                    <p className="text-sm">{attrs.absence_reason}</p>
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        {!isReadOnly && canEdit && (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">{t('appointments.detail.actions_title')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {attrs.type === 'virtual' && (
                <Button
                  variant="outline"
                  className="w-full justify-start gap-2"
                  onClick={() => setMeetingLinkOpen(true)}
                >
                  <Video className="h-4 w-4 text-purple-500" />
                  {t('appointments.detail.action_meeting_link') || 'Asignar enlace virtual'}
                </Button>
              )}
              {status === 'pending' && (
                <Button
                  variant="outline"
                  className="w-full justify-start gap-2"
                  onClick={() => setAssignOpen(true)}
                >
                  <UserCheck className="h-4 w-4 text-blue-500" />
                  {t('appointments.detail.action_assign')}
                </Button>
              )}
              {status === 'pending' && (
                <Button
                  variant="outline"
                  className="w-full justify-start gap-2"
                  onClick={() => confirm.mutate(appointment.id)}
                  disabled={confirm.isPending}
                >
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  {t('appointments.detail.action_confirm')}
                </Button>
              )}
              {(['pending', 'confirmed'] as AppointmentStatus[]).includes(status) && (
                <Button
                  variant="outline"
                  className="w-full justify-start gap-2 text-destructive hover:text-destructive"
                  onClick={() => setRejectOpen(true)}
                >
                  <XCircle className="h-4 w-4" />
                  {t('appointments.detail.action_reject')}
                </Button>
              )}
              {status === 'confirmed' && (
                <Button
                  variant="outline"
                  className="w-full justify-start gap-2 text-orange-600 hover:text-orange-600"
                  onClick={() => setAbsentOpen(true)}
                >
                  <UserX className="h-4 w-4" />
                  {t('appointments.detail.action_absent')}
                </Button>
              )}
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-1">
              <Clock className="h-4 w-4" /> {t('appointments.detail.history_title')}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex justify-between text-muted-foreground">
              <span>{t('appointments.detail.history_created')}</span>
              <span>{formatDate(attrs.created_at)}</span>
            </div>
            {attrs.confirmed_at && (
              <div className="flex justify-between text-blue-600">
                <span>{t('appointments.detail.history_confirmed')}</span>
                <span>{formatDate(attrs.confirmed_at)}</span>
              </div>
            )}
            {attrs.marked_absent_at && (
              <div className="flex justify-between text-orange-600">
                <span>{t('appointments.detail.history_absent')}</span>
                <span>{formatDate(attrs.marked_absent_at)}</span>
              </div>
            )}
            {attrs.cancelled_at && (
              <div className="flex justify-between text-muted-foreground">
                <span>{t('appointments.detail.history_cancelled')}</span>
                <span>{formatDate(attrs.cancelled_at)}</span>
              </div>
            )}
          </CardContent>
        </Card>

        {canDelete && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" className="w-full gap-2">
                <Trash2 className="h-4 w-4" />
                {t('appointments.detail.delete_button')}
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>{t('appointments.detail.delete_title')}</AlertDialogTitle>
                <AlertDialogDescription>
                  {t('appointments.detail.delete_description')}
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>{t('appointments.detail.cancel')}</AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleDelete}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  {t('appointments.detail.confirm_delete')}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>

      <AssignModal
        open={assignOpen}
        onOpenChange={setAssignOpen}
        isPending={assign.isPending}
        church_id={attrs.church_id}
        onConfirm={async (assignee_id) => {
          await assign.mutateAsync({ id: appointment.id, assignee_id })
        }}
      />
      <RejectModal
        open={rejectOpen}
        onOpenChange={setRejectOpen}
        isPending={reject.isPending}
        onConfirm={async (reason) => {
          await reject.mutateAsync({ id: appointment.id, reason })
        }}
      />
      <AbsentModal
        open={absentOpen}
        onOpenChange={setAbsentOpen}
        isPending={markAbsent.isPending}
        onConfirm={async (reason) => {
          await markAbsent.mutateAsync({ id: appointment.id, reason })
        }}
      />
      <MeetingLinkModal
        open={meetingLinkOpen}
        onOpenChange={setMeetingLinkOpen}
        initialValue={attrs.meeting_link}
        isPending={updateMeetingLink.isPending}
        onConfirm={async (meeting_link) => {
          await updateMeetingLink.mutateAsync({ id: appointment.id, meeting_link })
        }}
      />
    </div>
  )
}
