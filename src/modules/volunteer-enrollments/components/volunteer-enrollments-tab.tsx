"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Plus, Check, X, LogOut, Trash2 } from "lucide-react";
import { PermissionGuard } from "@/components/auth/permission-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { useTranslation } from "@/context/i18n-context";
import { useVolunteerEnrollments } from "@/modules/volunteer-enrollments/hooks/useVolunteerEnrollments";
import { useVolunteerEnrollmentsMutations } from "@/modules/volunteer-enrollments/hooks/useVolunteerEnrollmentsMutations";
import { VolunteerEnrollmentResource } from "@/modules/volunteer-enrollments/types";
import UserAvatar from "@/components/user-avatar";
import { EnrollMemberDialog } from "./enroll-member-dialog";
import { RejectEnrollmentDialog } from "./reject-enrollment-dialog";
import { VolunteerEnrollmentStatusBadge } from "./volunteer-enrollment-status-badge";
import { formatDateTime } from "@/lib/utils";

interface VolunteerEnrollmentsTabProps {
  opportunityId: string;
}

export function VolunteerEnrollmentsTab({
  opportunityId,
}: VolunteerEnrollmentsTabProps) {
  const { t } = useTranslation();
  const { data, isLoading } = useVolunteerEnrollments({
    volunteer_opportunity_id: opportunityId,
  });
  const { approveEnrollment, withdrawEnrollment, deleteEnrollment } =
    useVolunteerEnrollmentsMutations();

  const [enrollOpen, setEnrollOpen] = useState(false);
  const [rejectId, setRejectId] = useState<string | null>(null);
  const [withdrawId, setWithdrawId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const enrollments = data?.data ?? [];

  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-14 w-full rounded-lg" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {t("volunteering.enrollments.count").replace(
            "{count}",
            String(enrollments.length),
          )}
        </p>
        <PermissionGuard
          permissions={[PERMISSIONS.VOLUNTEER_ENROLLMENTS.CREATE]}
        >
          <Button size="sm" onClick={() => setEnrollOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            {t("volunteering.enrollments.enroll_button")}
          </Button>
        </PermissionGuard>
      </div>

      {enrollments.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            {t("volunteering.enrollments.empty")}
          </CardContent>
        </Card>
      ) : (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>
                  {t("volunteering.enrollments.columns.member")}
                </TableHead>
                <TableHead>
                  {t("volunteering.enrollments.columns.status")}
                </TableHead>
                <TableHead>
                  {t("volunteering.enrollments.columns.enrolled_at")}
                </TableHead>
                <TableHead>
                  {t("volunteering.enrollments.columns.notes")}
                </TableHead>
                <TableHead className="text-right">
                  {t("volunteering.enrollments.columns.actions")}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {enrollments.map((enrollment: VolunteerEnrollmentResource) => {
                const a = enrollment.attributes;
                const canDecide =
                  a.status === "pending" || a.status === "waitlisted";
                const canWithdraw = [
                  "pending",
                  "approved",
                  "waitlisted",
                ].includes(a.status);

                const member = a.member?.data;
                const memberName = member
                  ? `${member.first_name} ${member.last_name}`.trim()
                  : null;

                return (
                  <TableRow key={enrollment.id}>
                    <TableCell>
                      <div className="flex items-center gap-2.5">
                        <UserAvatar
                          name={memberName ?? "—"}
                          className="size-8 shrink-0"
                        />
                        <div className="flex flex-col min-w-0">
                          <p className="font-medium text-sm text-foreground truncate">
                            {memberName ?? "—"}
                          </p>
                          <p className="text-xs text-muted-foreground truncate">
                            {member?.email ?? "—"}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <VolunteerEnrollmentStatusBadge
                        status={a.status}
                        label={a.status_label}
                      />
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {a.enrolled_at
                        ? formatDateTime(a.enrolled_at, "dd MMM yyyy")
                        : "—"}
                    </TableCell>
                    <TableCell className="max-w-48 truncate text-sm text-muted-foreground">
                      {a.notes ?? "—"}
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-1">
                        {canDecide && (
                          <PermissionGuard
                            permissions={[
                              PERMISSIONS.VOLUNTEER_ENROLLMENTS.EDIT,
                            ]}
                          >
                            <Button
                              size="icon"
                              variant="ghost"
                              className="h-8 w-8 text-green-600 hover:text-green-600"
                              title={t(
                                "volunteering.enrollments.actions.approve",
                              )}
                              onClick={() =>
                                approveEnrollment.mutate(enrollment.id)
                              }
                            >
                              <Check className="h-4 w-4" />
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              className="h-8 w-8 text-destructive hover:text-destructive"
                              title={t(
                                "volunteering.enrollments.actions.reject",
                              )}
                              onClick={() => setRejectId(enrollment.id)}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </PermissionGuard>
                        )}
                        {canWithdraw && (
                          <PermissionGuard
                            permissions={[
                              PERMISSIONS.VOLUNTEER_ENROLLMENTS.EDIT,
                            ]}
                          >
                            <Button
                              size="icon"
                              variant="ghost"
                              className="h-8 w-8"
                              title={t(
                                "volunteering.enrollments.actions.withdraw",
                              )}
                              onClick={() => setWithdrawId(enrollment.id)}
                            >
                              <LogOut className="h-4 w-4" />
                            </Button>
                          </PermissionGuard>
                        )}
                        <PermissionGuard
                          permissions={[
                            PERMISSIONS.VOLUNTEER_ENROLLMENTS.DELETE,
                          ]}
                        >
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-8 w-8 text-destructive hover:text-destructive"
                            title={t("volunteering.enrollments.actions.delete")}
                            onClick={() => setDeleteId(enrollment.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </PermissionGuard>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}

      <EnrollMemberDialog
        opportunityId={opportunityId}
        open={enrollOpen}
        onOpenChange={setEnrollOpen}
      />
      <RejectEnrollmentDialog
        enrollmentId={rejectId}
        onOpenChange={(open) => !open && setRejectId(null)}
      />

      <AlertDialog
        open={!!withdrawId}
        onOpenChange={(open) => !open && setWithdrawId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t("volunteering.enrollments.dialogs.withdraw_title")}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t("volunteering.enrollments.dialogs.withdraw_desc")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={async () => {
                if (withdrawId) {
                  await withdrawEnrollment.mutateAsync(withdrawId);
                  setWithdrawId(null);
                }
              }}
            >
              {t("volunteering.enrollments.dialogs.withdraw_submit")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={!!deleteId}
        onOpenChange={(open) => !open && setDeleteId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t("volunteering.enrollments.dialogs.delete_title")}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t("volunteering.enrollments.dialogs.delete_desc")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={async () => {
                if (deleteId) {
                  await deleteEnrollment.mutateAsync({
                    id: deleteId,
                    opportunityId,
                  });
                  setDeleteId(null);
                }
              }}
            >
              {t("volunteering.enrollments.dialogs.delete_submit")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
