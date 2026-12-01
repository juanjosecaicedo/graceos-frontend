"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { UserCheck, CheckCircle, XCircle, UserX, Trash2, Video, Clock } from "lucide-react";
import { AppointmentResource, AppointmentStatus } from "@/modules/appointments/types";

interface Props {
  appointment: AppointmentResource;
  canEdit: boolean;
  canDelete: boolean;
  isReadOnly: boolean;
  onOpenMeetingLink: () => void;
  onOpenAssign: () => void;
  onConfirm: () => void;
  onOpenReject: () => void;
  onOpenAbsent: () => void;
  onDelete: () => void;
  isConfirmPending: boolean;
  formatDate: (val: string | null | undefined) => string;
  t: (key: string) => string;
}

export function AppointmentDetailSidebar({
  appointment, canEdit, canDelete, isReadOnly, onOpenMeetingLink, onOpenAssign,
  onConfirm, onOpenReject, onOpenAbsent, onDelete, isConfirmPending, formatDate, t,
}: Props) {
  const attrs = appointment.attributes;
  const status = attrs.status as AppointmentStatus;

  return (
    <div className="space-y-4">
      {!isReadOnly && canEdit && (
        <Card>
          <CardHeader className="pb-3"><CardTitle className="text-sm">{t("appointments.detail.actions_title")}</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {attrs.type === "virtual" && (
              <Button variant="outline" className="w-full justify-start gap-2" onClick={onOpenMeetingLink}>
                <Video className="h-4 w-4 text-purple-500" />{t("appointments.detail.action_meeting_link")}
              </Button>
            )}
            {status === "pending" && (
              <>
                <Button variant="outline" className="w-full justify-start gap-2" onClick={onOpenAssign}>
                  <UserCheck className="h-4 w-4 text-blue-500" />{t("appointments.detail.action_assign")}
                </Button>
                <Button variant="outline" className="w-full justify-start gap-2" onClick={onConfirm} disabled={isConfirmPending}>
                  <CheckCircle className="h-4 w-4 text-green-500" />{t("appointments.detail.action_confirm")}
                </Button>
              </>
            )}
            {(["pending", "confirmed"] as AppointmentStatus[]).includes(status) && (
              <Button variant="outline" className="w-full justify-start gap-2 text-destructive" onClick={onOpenReject}>
                <XCircle className="h-4 w-4" />{t("appointments.detail.action_reject")}
              </Button>
            )}
            {status === "confirmed" && (
              <Button variant="outline" className="w-full justify-start gap-2 text-orange-600" onClick={onOpenAbsent}>
                <UserX className="h-4 w-4" />{t("appointments.detail.action_absent")}
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-1"><Clock className="h-4 w-4" /> {t("appointments.detail.history_title")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <div className="flex justify-between text-muted-foreground"><span>{t("appointments.detail.history_created")}</span><span>{formatDate(attrs.created_at)}</span></div>
          {attrs.confirmed_at && <div className="flex justify-between text-blue-600"><span>{t("appointments.detail.history_confirmed")}</span><span>{formatDate(attrs.confirmed_at)}</span></div>}
          {attrs.marked_absent_at && <div className="flex justify-between text-orange-600"><span>{t("appointments.detail.history_absent")}</span><span>{formatDate(attrs.marked_absent_at)}</span></div>}
          {attrs.cancelled_at && <div className="flex justify-between text-muted-foreground"><span>{t("appointments.detail.history_cancelled")}</span><span>{formatDate(attrs.cancelled_at)}</span></div>}
        </CardContent>
      </Card>

      {canDelete && (
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="destructive" className="w-full gap-2"><Trash2 className="h-4 w-4" />{t("appointments.detail.delete_button")}</Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader><AlertDialogTitle>{t("appointments.detail.delete_title")}</AlertDialogTitle><AlertDialogDescription>{t("appointments.detail.delete_description")}</AlertDialogDescription></AlertDialogHeader>
            <AlertDialogFooter><AlertDialogCancel>{t("appointments.detail.cancel")}</AlertDialogCancel><AlertDialogAction onClick={onDelete} className="bg-destructive text-destructive-foreground">{t("appointments.detail.confirm_delete")}</AlertDialogAction></AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </div>
  );
}
