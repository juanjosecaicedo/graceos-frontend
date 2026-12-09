"use client";

import { Card, CardContent } from "@/components/ui/card";
import { useTranslation } from "@/context/i18n-context";
import { FriendChallengeStats } from "../../types";

/** Running challenges, members playing, teams forming and how nudges work out. */
export function FriendsKpis({ stats }: { stats?: FriendChallengeStats }) {
  const { t } = useTranslation();
  const k = (key: string, params?: Record<string, string | number>) => t(`daily_challenges.friends.kpis.${key}`, params);
  const s = stats;

  const kpis = [
    { key: "running", value: s?.running ?? 0, hint: k("running_hint", { teams: s?.running_teams ?? 0, solo: s?.running_solo ?? 0 }) },
    { key: "players", value: s?.players ?? 0, hint: s?.players_percent == null ? "—" : k("players_hint", { percent: s.players_percent }) },
    {
      key: "forming", value: s?.forming ?? 0,
      hint: [k("forming_hint", { count: s?.pending_invitations ?? 0 }), s?.pending_approval ? k("approval_hint", { count: s.pending_approval }) : null].filter(Boolean).join(" · "),
    },
    { key: "nudges", value: s?.nudges_week ?? 0, hint: s?.nudges_answered_percent == null ? "—" : k("nudges_hint", { percent: s.nudges_answered_percent }) },
  ];

  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {kpis.map((kpi) => (
        <Card key={kpi.key} className="py-4">
          <CardContent className="flex flex-col gap-1 px-4">
            <span className="text-sm text-muted-foreground">{k(kpi.key)}</span>
            <span className="text-2xl font-semibold tabular-nums">{kpi.value}</span>
            <span className="truncate text-xs text-muted-foreground">{kpi.hint}</span>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
