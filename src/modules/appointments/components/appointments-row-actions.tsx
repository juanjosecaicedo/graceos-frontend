"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { UserCheck, CheckCircle, XCircle, UserX, Eye, Video } from "lucide-react";
import { AppointmentResource, AppointmentStatus } from "@/modules/appointments/types";

interface Props {
  appointment: AppointmentResource;
  locale: string;
  canEdit: boolean;
  onOpenAssign: (a: AppointmentResource) => void;
  onOpenReject: (a: AppointmentResource) => void;
  onOpenAbsent: (a: AppointmentResource) => void;
  onOpenMeetingLink: (a: AppointmentResource) => void;
  onConfirm: (id: string | number) => void;
  t: (key: string) => string;
}

export function AppointmentsRowActions({
  appointment, locale, canEdit, onOpenAssign, onOpenReject, onOpenAbsent,
  onOpenMeetingLink, onConfirm, t,
}: Props) {
  const router = useRouter();
  const status = appointment.attributes.status as AppointmentStatus;
  const isReadOnly = ["completed", "cancelled", "rejected"].includes(status);

  return (
    <div className="flex items-center gap-1">
      <Button
        variant="ghost"
        size="sm"
        onClick={(e) => { e.stopPropagation(); router.push(`/${locale}/appointments/${appointment.id}`); }}
        title={t("appointments.list.action_view")}
      >
        <Eye className="h-4 w-4" />
      </Button>
      {!isReadOnly && canEdit && (
        <>
          {appointment.attributes.type === "virtual" && (
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => { e.stopPropagation(); onOpenMeetingLink(appointment); }}
              title={t("appointments.list.action_meeting_link")}
            >
              <Video className="h-4 w-4 text-purple-500" />
            </Button>
          )}
          {status === "pending" && (
            <>
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => { e.stopPropagation(); onOpenAssign(appointment); }}
                title={t("appointments.list.action_assign")}
              >
                <UserCheck className="h-4 w-4 text-blue-500" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => { e.stopPropagation(); onConfirm(appointment.id); }}
                title={t("appointments.list.action_confirm")}
              >
                <CheckCircle className="h-4 w-4 text-green-500" />
              </Button>
            </>
          )}
          {(["pending", "confirmed"] as AppointmentStatus[]).includes(status) && (
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => { e.stopPropagation(); onOpenReject(appointment); }}
              title={t("appointments.list.action_reject")}
            >
              <XCircle className="h-4 w-4 text-red-500" />
            </Button>
          )}
          {status === "confirmed" && (
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => { e.stopPropagation(); onOpenAbsent(appointment); }}
              title={t("appointments.list.action_absent")}
            >
              <UserX className="h-4 w-4 text-orange-500" />
            </Button>
          )}
        </>
      )}
    </div>
  );
}

