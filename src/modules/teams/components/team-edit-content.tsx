"use client";

import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useTeam } from "@/modules/teams/hooks/useTeamsQueries";
import { useTeamsMutations } from "@/modules/teams/hooks/useTeamsMutations";
import TeamForm from "./team-form";

export function TeamEditContent({ teamId }: { teamId: string }) {
  const router = useRouter();
  const { data, isLoading } = useTeam(teamId);
  const { update } = useTeamsMutations();
  const team = data?.data;

  return (
    <Card className="max-w-2xl">
      <CardContent>
        {isLoading || !team ? <Skeleton className="h-64 w-full" /> : (
          <TeamForm
            mode="edit"
            isSubmitting={update.isPending}
            defaultValues={{
              name: team.attributes.name,
              color: team.attributes.color,
              church_id: team.attributes.church_id,
            }}
            onCancel={() => router.push(`/teams/${teamId}`)}
            onSubmit={async (values) => {
              await update.mutateAsync({ id: teamId, ...values });
              router.push(`/teams/${teamId}`);
            }}
          />
        )}
      </CardContent>
    </Card>
  );
}
