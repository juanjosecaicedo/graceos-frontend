"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { useChurchScope } from "@/modules/church-scope/context";
import { useKidsCheckinMutations } from "../../hooks/useKidsCheckinMutations";
import { useKidsCheckinSettings } from "../../hooks/useKidsCheckinQueries";
import { KidsCheckinSettingsForm } from "./kids-checkin-settings-form";

/** Check-in rules of the active church. */
export function KidsCheckinSettingsContent() {
  const { churchId } = useChurchScope();
  const { data, isLoading } = useKidsCheckinSettings(churchId);
  const { updateSettings } = useKidsCheckinMutations();

  if (isLoading || !data || !churchId) return <Skeleton className="h-96 w-full" />;

  return (
    <KidsCheckinSettingsForm
      key={churchId}
      settings={data.data}
      isPending={updateSettings.isPending}
      onSubmit={async (values) => {
        await updateSettings.mutateAsync({ ...values, church_id: churchId });
      }}
    />
  );
}
