"use client";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { User, UserCheck, Calendar, Tag, MapPin, Video, FileText, Edit, Link as LinkIcon } from "lucide-react";
import { AppointmentResource, AppointmentStatus } from "@/modules/appointments/types";
import { AppointmentStatusBadge } from "./appointment-status-badge";
import { AppointmentTypeBadge } from "./appointment-type-badge";

interface Props {
  appointment: AppointmentResource;
  canEdit: boolean;
  isReadOnly: boolean;
  formattedDate: string;
  onEdit: () => void;
  onOpenMeetingLink: () => void;
  t: (key: string) => string;
}

export function AppointmentDetailMainCard({
  appointment, canEdit, isReadOnly, formattedDate, onEdit, onOpenMeetingLink, t,
}: Props) {
  const attrs = appointment.attributes;
  const status = attrs.status as AppointmentStatus;

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <AppointmentStatusBadge status={status} />
            <AppointmentTypeBadge type={attrs.type} />
          </div>
          {!isReadOnly && canEdit && (
            <Button variant="outline" size="sm" onClick={onEdit}>
              <Edit className="h-4 w-4 mr-1" />{t("appointments.detail.edit_button")}
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground flex items-center gap-1"><User className="h-3 w-3" /> {t("appointments.detail.member_label")}</p>
            {attrs.member?.data ? (
              <div>
                <p className="font-medium">{`${attrs.member.data.first_name} ${attrs.member.data.last_name}`}</p>
                <p className="text-sm text-muted-foreground">{attrs.member.data.email}</p>
              </div>
            ) : <p className="text-muted-foreground">—</p>}
          </div>

          <div className="space-y-1">
            <p className="text-xs text-muted-foreground flex items-center gap-1"><UserCheck className="h-3 w-3" /> {t("appointments.detail.assignee_label")}</p>
            <p className="font-medium">{attrs.assignee?.data ? `${attrs.assignee.data.first_name} ${attrs.assignee.data.last_name}` : t("appointments.detail.unassigned")}</p>
          </div>

          <div className="space-y-1">
            <p className="text-xs text-muted-foreground flex items-center gap-1"><Calendar className="h-3 w-3" /> {t("appointments.detail.scheduled_at_label")}</p>
            <p className="font-medium">{formattedDate}</p>
          </div>

          <div className="space-y-1">
            <p className="text-xs text-muted-foreground flex items-center gap-1"><Tag className="h-3 w-3" /> {t("appointments.detail.category_label")}</p>
            <p className="font-medium">{attrs.category?.data?.attributes.name ?? t("appointments.detail.no_category")}</p>
          </div>

          {attrs.location && (
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground flex items-center gap-1"><MapPin className="h-3 w-3" /> {t("appointments.detail.location_label")}</p>
              <p className="font-medium">{attrs.location}</p>
            </div>
          )}

          {attrs.type === "virtual" && (
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground flex items-center gap-1"><Video className="h-3 w-3" /> {t("appointments.detail.meeting_link_label")}</p>
              {attrs.meeting_link ? (
                <div className="flex items-center gap-2">
                  <a href={attrs.meeting_link} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline text-sm flex items-center gap-1 font-medium">
                    <LinkIcon className="h-3 w-3" />{t("appointments.detail.open_link")}
                  </a>
                  {!isReadOnly && canEdit && <Button variant="ghost" size="icon" className="h-6 w-6" onClick={onOpenMeetingLink}><Edit className="h-3 w-3" /></Button>}
                </div>
              ) : <Button variant="outline" size="sm" onClick={onOpenMeetingLink}>{t("appointments.detail.action_meeting_link")}</Button>}
            </div>
          )}
        </div>

        {attrs.notes && (
          <div className="border-t pt-4 space-y-1">
            <p className="text-xs text-muted-foreground flex items-center gap-1"><FileText className="h-3 w-3" /> {t("appointments.detail.notes_label")}</p>
            <p className="text-sm whitespace-pre-wrap">{attrs.notes}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
