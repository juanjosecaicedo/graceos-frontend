"use client";

import { Flame } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useTranslation } from "@/context/i18n-context";
import { DailyChallengeSummary, LeaderboardPeriod } from "../../types";
import { WidgetLeaderRow } from "./widget-leader-row";

interface Props {
  summary: DailyChallengeSummary;
  period: LeaderboardPeriod;
  onPeriodChange: (period: LeaderboardPeriod) => void;
}

/** Top members by points (for a period) and by their best streak ever. */
export function WidgetLeaders({ summary, period, onPeriodChange }: Props) {
  const { t } = useTranslation();
  const empty = (key: string) => (
    <p className="rounded-xl border border-dashed p-4 text-center text-xs text-muted-foreground">{t(key)}</p>
  );

  return (
    <Tabs defaultValue="points" className="flex flex-col gap-3">
      <TabsList className="w-full">
        <TabsTrigger value="points" className="flex-1">{t("daily_challenges.widget.top_points")}</TabsTrigger>
        <TabsTrigger value="streaks" className="flex-1">{t("daily_challenges.widget.top_streaks")}</TabsTrigger>
      </TabsList>

      <TabsContent value="points" className="flex flex-col gap-2">
        <ToggleGroup
          type="single" variant="outline" size="sm" value={period}
          onValueChange={(v) => v && onPeriodChange(v as LeaderboardPeriod)}
          aria-label={t("daily_challenges.widget.period")}
        >
          {(["week", "month", "all"] as const).map((p) => (
            <ToggleGroupItem key={p} value={p} className="flex-1">{t(`daily_challenges.leaderboard.periods.${p}`)}</ToggleGroupItem>
          ))}
        </ToggleGroup>
        {summary.top_members.length === 0
          ? empty("daily_challenges.widget.top_empty")
          : summary.top_members.map((m) => (
              <WidgetLeaderRow
                key={m.rank} rank={m.rank} name={m.name}
                detail={t("daily_challenges.widget.streak_days", { count: m.current_streak })}
                value={`${m.points} pts`}
              />
            ))}
      </TabsContent>

      <TabsContent value="streaks" className="flex flex-col gap-2">
        {summary.top_streaks.length === 0
          ? empty("daily_challenges.widget.streaks_empty")
          : summary.top_streaks.map((m) => (
              <WidgetLeaderRow
                key={m.rank} rank={m.rank} name={m.name}
                detail={m.current_streak > 0
                  ? t("daily_challenges.widget.current_streak", { count: m.current_streak })
                  : t("daily_challenges.widget.streak_broken")}
                value={
                  <Badge variant="secondary" className="gap-1 tabular-nums">
                    <Flame className="size-3" aria-hidden="true" />
                    {t("daily_challenges.widget.days", { count: m.best_streak })}
                  </Badge>
                }
              />
            ))}
      </TabsContent>
    </Tabs>
  );
}
