"use client";

import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { useTeamsMutations } from "@/modules/teams/hooks/useTeamsMutations";
import TeamForm from "./team-form";

export function TeamCreateContent() {
  const router = useRouter();
  const { create } = useTeamsMutations();

  return (
    <Card className="max-w-2xl">
      <CardContent>
        <TeamForm
          mode="create"
          isSubmitting={create.isPending}
          onCancel={() => router.push("/teams")}
          onSubmit={async (data) => {
            const res = await create.mutateAsync(data);
            router.push(res?.data?.id ? `/teams/${res.data.id}?add=1` : "/teams");
          }}
        />
      </CardContent>
    </Card>
  );
}
