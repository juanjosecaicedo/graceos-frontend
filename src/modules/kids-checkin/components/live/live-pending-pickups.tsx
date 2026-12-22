"use client";

import { Button } from "@/components/ui/button";
import { usePermissions } from "@/components/auth/permission-guard";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { useKidsCheckinMutations } from "../../hooks/useKidsCheckinMutations";
import { KidsCheckinLive } from "../../types";
import { LivePanel } from "./live-panel";

interface Props {
  pickups: KidsCheckinLive["pending_pickups"];
  churchId?: number;
}

/** Someone not on the family's list wants to pick up a child. */
export function LivePendingPickups({ pickups, churchId }: Props) {
  const { t } = useTranslation();
  const { hasPermission } = usePermissions();
  const { decide } = useKidsCheckinMutations();
  const canApprove = hasPermission(PERMISSIONS.KIDS_CHECKIN.APPROVE);

  return (
    <LivePanel title={t("kids_checkin.live.pending_title")} empty={t("kids_checkin.live.pending_empty")} count={pickups.length}>
      {pickups.map(({ id, attributes }) => (
        <li key={id} className="space-y-2 rounded-lg border p-3">
          <p className="text-sm">
            {t("kids_checkin.live.pending_text", { person: attributes.person_name, child: attributes.child_name ?? "" })}
          </p>
          {attributes.room_name && <p className="text-xs text-muted-foreground">{attributes.room_name}</p>}
          {canApprove && (
            <div className="flex gap-2">
              <Button size="sm" onClick={() => decide.mutate({ id, decision: "approve", churchId })} disabled={decide.isPending}>
                {t("kids_checkin.live.approve")}
              </Button>
              <Button size="sm" variant="outline" onClick={() => decide.mutate({ id, decision: "reject", churchId })} disabled={decide.isPending}>
                {t("kids_checkin.live.reject")}
              </Button>
            </div>
          )}
        </li>
      ))}
    </LivePanel>
  );
}
