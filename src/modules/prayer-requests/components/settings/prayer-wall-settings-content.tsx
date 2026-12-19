"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { useChurchScope } from "@/modules/church-scope/context";
import { usePrayerWallSettings } from "../../hooks/usePrayerWallQueries";
import { usePrayerWallMutations } from "../../hooks/usePrayerWallMutations";
import { PrayerWallSettingsForm } from "./prayer-wall-settings-form";

/** Settings of the prayer wall of the active church. */
export function PrayerWallSettingsContent() {
  const { churchId } = useChurchScope();
  const { data, isLoading } = usePrayerWallSettings(churchId);
  const { updateSettings } = usePrayerWallMutations();

  if (isLoading || !data || !churchId) {
    return <Skeleton className="h-96 w-full" />;
  }

  return (
    <PrayerWallSettingsForm
      key={churchId}
      settings={data.data}
      isPending={updateSettings.isPending}
      onSubmit={async (values) => {
        await updateSettings.mutateAsync({ ...values, church_id: churchId });
      }}
    />
  );
}
