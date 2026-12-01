"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus } from "lucide-react";
import { PermissionGuard } from "@/components/auth/permission-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { useTranslation } from "@/context/i18n-context";
import { useVolunteerEnrollments } from "@/modules/volunteer-enrollments/hooks/useVolunteerEnrollments";
import { useVolunteerEnrollmentsMutations } from "@/modules/volunteer-enrollments/hooks/useVolunteerEnrollmentsMutations";
import { EnrollMemberDialog } from "./enroll-member-dialog";
import { RejectEnrollmentDialog } from "./reject-enrollment-dialog";
import { VolunteerEnrollmentsTable } from "./volunteer-enrollments-table";
import { VolunteerEnrollmentActionDialogs } from "./volunteer-enrollment-action-dialogs";

interface VolunteerEnrollmentsTabProps {
  opportunityId: string;
}

export function VolunteerEnrollmentsTab({ opportunityId }: VolunteerEnrollmentsTabProps) {
  const { t } = useTranslation();
  const { data, isLoading } = useVolunteerEnrollments({ volunteer_opportunity_id: opportunityId });
  const { approveEnrollment, withdrawEnrollment, deleteEnrollment } = useVolunteerEnrollmentsMutations();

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
          {t("volunteering.enrollments.count", { count: enrollments.length })}
        </p>
        <PermissionGuard permissions={[PERMISSIONS.VOLUNTEER_ENROLLMENTS.CREATE]}>
          <Button size="sm" onClick={() => setEnrollOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            {t("volunteering.enrollments.enroll_button")}
          </Button>
        </PermissionGuard>
      </div>

      <VolunteerEnrollmentsTable
        enrollments={enrollments}
        onApprove={(id) => approveEnrollment.mutate(id)}
        onReject={setRejectId}
        onWithdraw={setWithdrawId}
        onDelete={setDeleteId}
      />

      <EnrollMemberDialog opportunityId={opportunityId} open={enrollOpen} onOpenChange={setEnrollOpen} />
      <RejectEnrollmentDialog enrollmentId={rejectId} onOpenChange={(open) => !open && setRejectId(null)} />
      <VolunteerEnrollmentActionDialogs
        withdrawId={withdrawId}
        onWithdrawClose={() => setWithdrawId(null)}
        onConfirmWithdraw={async () => { if (withdrawId) { await withdrawEnrollment.mutateAsync(withdrawId); setWithdrawId(null); } }}
        deleteId={deleteId}
        onDeleteClose={() => setDeleteId(null)}
        onConfirmDelete={async () => { if (deleteId) { await deleteEnrollment.mutateAsync({ id: deleteId, opportunityId }); setDeleteId(null); } }}
      />
    </div>
  );
}
