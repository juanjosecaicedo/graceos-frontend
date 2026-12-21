"use client";

import { useState } from "react";
import { useTranslation } from "@/context/i18n-context";
import { Segmented } from "@/modules/dashboard/components/segmented";
import { DailyChallengeSummary } from "../../types";
import { WidgetLeaderRow } from "./widget-leader-row";

/** Top members by points (this month) or by their best streak ever. */
export function WidgetLeaders({ summary }: { summary: DailyChallengeSummary }) {
  const { t } = useTranslation();
  const [tab, setTab] = useState<"points" | "streaks">("points");
  const rows =
    tab === "points"
      ? summary.top_members.map((m) => ({ rank: m.rank, name: m.name, avatar_url: m.avatar_url, value: `${m.points} pts` }))
      : summary.top_streaks.map((m) => ({
          rank: m.rank,
          name: m.name,
          avatar_url: m.avatar_url,
          value: t("daily_challenges.widget.days", { count: m.best_streak }),
        }));

  return (
    <div className="flex flex-col gap-2">
      <Segmented
        label={t("daily_challenges.widget.top_points")}
        value={tab}
        onChange={setTab}
        options={[
          { value: "points", label: t("daily_challenges.widget.top_points") },
          { value: "streaks", label: t("daily_challenges.widget.top_streaks") },
        ]}
      />
      {rows.length === 0 ? (
        <p className="py-4 text-center text-xs text-muted-foreground">
          {t(`daily_challenges.widget.${tab === "points" ? "top_empty" : "streaks_empty"}`)}
        </p>
      ) : (
        <ul>{rows.map((row) => <WidgetLeaderRow key={row.rank} {...row} />)}</ul>
      )}
    </div>
  );
}
