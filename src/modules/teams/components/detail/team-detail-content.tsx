"use client";

import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import { usePermissions } from "@/components/auth/permission-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { useTeam } from "@/modules/teams/hooks/useTeamsQueries";
import { TeamMemberPicker } from "../picker/team-member-picker";
import { TeamRoster } from "./team-roster";
import { TeamDetailsCard } from "./team-details-card";

export function TeamDetailContent({ teamId }: { teamId: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { hasPermission } = usePermissions();
  const canEdit = hasPermission(PERMISSIONS.TEAMS.EDIT);
  const [pickerOpen, setPickerOpen] = useState(searchParams.get("add") === "1");
  const { data, isLoading } = useTeam(teamId);
  const team = data?.data;

  const setPicker = (open: boolean) => {
    setPickerOpen(open);
    if (!open && searchParams.has("add")) router.replace(pathname, { scroll: false });
  };

  if (isLoading || !team) return <Skeleton className="h-[480px] w-full rounded-xl" />;

  return (
    <div className="flex flex-wrap items-start gap-6">
      <TeamRoster teamId={teamId} canEdit={canEdit} onAdd={() => setPicker(true)} />
      <TeamDetailsCard team={team} />
      {canEdit && (
        <TeamMemberPicker
          open={pickerOpen}
          onOpenChange={setPicker}
          teamId={teamId}
          teamName={team.attributes.name}
          churchId={team.attributes.church_id}
          churchName={team.attributes.church?.data.name}
        />
      )}
    </div>
  );
}
