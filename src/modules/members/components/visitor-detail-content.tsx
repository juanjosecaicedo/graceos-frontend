"use client";

import { useState } from "react";
import { useMember } from "@/modules/members/hooks/useMembersQueries";
import { useVisitorFollowUps } from "@/modules/members/hooks/useVisitorFollowUpsQueries";
import { useVisitorFollowUpsMutations } from "@/modules/members/hooks/useVisitorFollowUpsMutations";
import { PermissionGuard } from "@/components/auth/permission-guard";
import { PERMISSIONS } from "@/lib/permissions";
import type { VisitorFollowUpResource } from "@/modules/members/types/members";
import { VisitorFollowUpCreateForm } from "./visitor-follow-up-create-form";
import { VisitorInfoCard } from "./visitor-info-card";
import { VisitorFollowUpsList } from "./visitor-follow-ups-list";

interface Props {
  memberId: string;
}

export default function VisitorDetailContent({ memberId }: Props) {
  const [editingFollowUp, setEditingFollowUp] = useState<VisitorFollowUpResource | null>(null);
  const { data: memberData, isLoading: memberLoading } = useMember(memberId);
  const { data: followUpsData, isLoading: followUpsLoading } = useVisitorFollowUps(memberId);
  const { destroy } = useVisitorFollowUpsMutations(memberId);

  const member = memberData?.data;
  const followUps = followUpsData?.data ?? [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-1 space-y-4">
        <VisitorInfoCard member={member} isLoading={memberLoading} />
        <PermissionGuard permissions={[PERMISSIONS.MEMBERS.EDIT]}>
          <VisitorFollowUpCreateForm
            memberId={memberId}
            churchId={member?.attributes.church_id}
            editingFollowUp={editingFollowUp}
            onCancelEdit={() => setEditingFollowUp(null)}
          />
        </PermissionGuard>
      </div>
      <div className="lg:col-span-2">
        <VisitorFollowUpsList
          followUps={followUps}
          isLoading={followUpsLoading}
          isDeleting={destroy.isPending}
          onEdit={setEditingFollowUp}
          onDelete={(id) => destroy.mutate(id)}
        />
      </div>
    </div>
  );
}
