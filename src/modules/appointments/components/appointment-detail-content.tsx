"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { format } from "date-fns";
import { es, enUS } from "date-fns/locale";
import { usePermissions } from "@/components/auth/permission-guard";
import { AppointmentResource, AppointmentStatus } from "@/modules/appointments/types";
import { useAppointmentsMutations } from "../hooks/useAppointmentsMutations";
import { AppointmentForm } from "./appointment-form";
import { AppointmentDetailMainCard } from "./appointment-detail-main-card";
import { AppointmentDetailSidebar } from "./appointment-detail-sidebar";
import { AppointmentsModals } from "./appointments-modals";
import { useTranslation } from "@/context/i18n-context";

export function AppointmentDetailContent({ appointment }: { appointment: AppointmentResource }) {
  const router = useRouter();
  const { locale, t } = useTranslation();
  const { hasPermission } = usePermissions();
  const canEdit = hasPermission("edit_appointments");
  const canDelete = hasPermission("delete_appointments");

  const [isEditing, setIsEditing] = useState(false);
  const [assignOpen, setAssignOpen] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [absentOpen, setAbsentOpen] = useState(false);
  const [meetingLinkOpen, setMeetingLinkOpen] = useState(false);

  const { update, destroy, assign, confirm, reject, markAbsent, updateMeetingLink } = useAppointmentsMutations();
  const dateFnsLocale = locale === "es" ? es : enUS;

  const formatDate = (val: string | null | undefined): string => {
    if (!val) return "—";
    try {
      return format(new Date(val), "dd 'de' MMMM yyyy, HH:mm", { locale: dateFnsLocale });
    } catch {
      return val;
    }
  };

  const status = appointment.attributes.status as AppointmentStatus;
  const isReadOnly = ["completed", "cancelled", "rejected"].includes(status);

  if (isEditing) {
    return (
      <Card>
        <CardHeader><CardTitle className="text-lg">{t("appointments.detail.card_edit_title")}</CardTitle></CardHeader>
        <CardContent>
          <AppointmentForm
            initialData={appointment} isPending={update.isPending} onCancel={() => setIsEditing(false)}
            onSubmit={async (data) => { await update.mutateAsync({ id: appointment.id, ...data }); setIsEditing(false); }}
          />
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-6">
        <AppointmentDetailMainCard
          appointment={appointment} canEdit={canEdit} isReadOnly={isReadOnly}
          formattedDate={formatDate(appointment.attributes.scheduled_at)}
          onEdit={() => setIsEditing(true)} onOpenMeetingLink={() => setMeetingLinkOpen(true)} t={t}
        />
      </div>

      <AppointmentDetailSidebar
        appointment={appointment} canEdit={canEdit} canDelete={canDelete} isReadOnly={isReadOnly}
        onOpenMeetingLink={() => setMeetingLinkOpen(true)} onOpenAssign={() => setAssignOpen(true)}
        onConfirm={() => confirm.mutate(appointment.id)} onOpenReject={() => setRejectOpen(true)}
        onOpenAbsent={() => setAbsentOpen(true)}
        onDelete={async () => { await destroy.mutateAsync(appointment.id); router.push(`/${locale}/appointments`); }}
        isConfirmPending={confirm.isPending} formatDate={formatDate} t={t}
      />

      <AppointmentsModals
        selectedAppointment={appointment} assignOpen={assignOpen} setAssignOpen={setAssignOpen}
        rejectOpen={rejectOpen} setRejectOpen={setRejectOpen} absentOpen={absentOpen} setAbsentOpen={setAbsentOpen}
        meetingLinkOpen={meetingLinkOpen} setMeetingLinkOpen={setMeetingLinkOpen}
        onAssign={async (id, aId) => { await assign.mutateAsync({ id, assignee_id: aId }); }}
        onReject={async (id, r) => { await reject.mutateAsync({ id, reason: r }); }}
        onAbsent={async (id, r) => { await markAbsent.mutateAsync({ id, reason: r }); }}
        onMeetingLink={async (id, link) => { await updateMeetingLink.mutateAsync({ id, meeting_link: link }); }}
        isAssignPending={assign.isPending} isRejectPending={reject.isPending}
        isAbsentPending={markAbsent.isPending} isMeetingLinkPending={updateMeetingLink.isPending}
      />
    </div>
  );
}
