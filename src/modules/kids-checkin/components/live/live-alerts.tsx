"use client";

import { useTranslation } from "@/context/i18n-context";
import { KidsCheckinLive } from "../../types";
import { LivePanel } from "./live-panel";

/** Calls to parents with no answer after five minutes. */
export function LiveAlerts({ alerts }: { alerts: KidsCheckinLive["unanswered_alerts"] }) {
  const { t } = useTranslation();

  return (
    <LivePanel title={t("kids_checkin.live.alerts_title")} empty={t("kids_checkin.live.alerts_empty")} count={alerts.length}>
      {alerts.map((alert) => (
        <li key={alert.id} className="rounded-lg border p-3">
          <p className="text-sm font-medium">{alert.child_name}</p>
          <p className="text-xs text-muted-foreground">
            {[alert.reason_label, alert.room_name].filter(Boolean).join(" · ")}
          </p>
        </li>
      ))}
    </LivePanel>
  );
}
