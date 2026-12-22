"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { TableCell, TableRow } from "@/components/ui/table";
import { Check, X, LogOut, Trash2 } from "lucide-react";
import { PermissionGuard } from "@/components/auth/permission-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { useTranslation } from "@/context/i18n-context";
import { VolunteerEnrollmentResource } from "../types";
import UserAvatar from "@/components/user-avatar";
import { VolunteerEnrollmentStatusBadge } from "./volunteer-enrollment-status-badge";
import { formatDateTime } from "@/lib/utils";

interface VolunteerEnrollmentsRowProps {
  enrollment: VolunteerEnrollmentResource;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
  onWithdraw: (id: string) => void;
  onDelete: (id: string) => void;
}

export function VolunteerEnrollmentsRow({
  enrollment,
  onApprove,
  onReject,
  onWithdraw,
  onDelete,
}: VolunteerEnrollmentsRowProps) {
  const { t } = useTranslation();
  const a = enrollment.attributes;
  const canDecide = a.status === "pending" || a.status === "waitlisted";
  const canWithdraw = ["pending", "approved", "waitlisted"].includes(a.status);
  const member = a.member?.data;
  const memberName = member ? `${member.first_name} ${member.last_name}`.trim() : null;

  return (
    <TableRow>
      <TableCell>
        <div className="flex items-center gap-2.5">
          <UserAvatar name={memberName ?? "—"} avatar={member?.avatar_url} color={member?.color} className="size-8 shrink-0" />
          <div className="flex flex-col min-w-0">
            <p className="font-medium text-sm text-foreground truncate">{memberName ?? "—"}</p>
            <p className="text-xs text-muted-foreground truncate">{member?.email ?? "—"}</p>
          </div>
        </div>
      </TableCell>
      <TableCell><VolunteerEnrollmentStatusBadge status={a.status} label={a.status_label} /></TableCell>
      <TableCell className="text-sm text-muted-foreground">{a.enrolled_at ? formatDateTime(a.enrolled_at, "dd MMM yyyy") : "—"}</TableCell>
      <TableCell className="max-w-48 truncate text-sm text-muted-foreground">{a.notes ?? "—"}</TableCell>
      <TableCell>
        <div className="flex justify-end gap-1">
          {canDecide && (
            <PermissionGuard permissions={[PERMISSIONS.VOLUNTEER_ENROLLMENTS.EDIT]}>
              <Button size="icon" variant="ghost" className="h-8 w-8 text-green-600 hover:text-green-600" title={t("volunteering.enrollments.actions.approve")} onClick={() => onApprove(enrollment.id)}>
                <Check className="h-4 w-4" />
              </Button>
              <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive hover:text-destructive" title={t("volunteering.enrollments.actions.reject")} onClick={() => onReject(enrollment.id)}>
                <X className="h-4 w-4" />
              </Button>
            </PermissionGuard>
          )}
          {canWithdraw && (
            <PermissionGuard permissions={[PERMISSIONS.VOLUNTEER_ENROLLMENTS.EDIT]}>
              <Button size="icon" variant="ghost" className="h-8 w-8" title={t("volunteering.enrollments.actions.withdraw")} onClick={() => onWithdraw(enrollment.id)}>
                <LogOut className="h-4 w-4" />
              </Button>
            </PermissionGuard>
          )}
          <PermissionGuard permissions={[PERMISSIONS.VOLUNTEER_ENROLLMENTS.DELETE]}>
            <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive hover:text-destructive" title={t("volunteering.enrollments.actions.delete")} onClick={() => onDelete(enrollment.id)}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </PermissionGuard>
        </div>
      </TableCell>
    </TableRow>
  );
}

