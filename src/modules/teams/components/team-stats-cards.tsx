"use client";

import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Users, ShieldCheck, UserCheck, Crown } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import type { TeamAttributes } from "@/modules/teams/types";
import type { ApiResource } from "@/types/Api";

type Team = ApiResource<TeamAttributes>;

export function TeamStatsCards({ totalTeams, teams }: { totalTeams: number; teams: Team[] }) {
  const { t } = useTranslation();

  const totalMembers = useMemo(
    () => teams.reduce((acc, team) => acc + (team.attributes.members?.length ?? 0), 0),
    [teams],
  );

  const totalLeaders = useMemo(
    () => teams.reduce((acc, team) => acc + (team.attributes.members ?? []).filter((m) => m.attributes.is_leader).length, 0),
    [teams],
  );

  const stats = [
    {
      title: t("teams.stats.total_teams"), value: totalTeams, badge: t("teams.stats.ministries"),
      desc: t("teams.stats.total_desc"), icon: Users, color: "text-primary bg-primary/10 border-primary/20",
    },
    {
      title: t("teams.stats.active_teams"), value: totalTeams, badge: t("teams.stats.active_badge"),
      desc: t("teams.stats.active_desc"), icon: ShieldCheck, color: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
    },
    {
      title: t("teams.stats.total_members"), value: totalMembers, badge: t("teams.stats.servers_badge"),
      desc: t("teams.stats.members_desc"), icon: UserCheck, color: "text-purple-600 dark:text-purple-400 bg-purple-500/10 border-purple-500/20",
    },
    {
      title: t("teams.stats.leaders"), value: totalLeaders, badge: t("teams.stats.in_charge_badge"),
      desc: t("teams.stats.leader_desc"), icon: Crown, color: "text-blue-600 dark:text-blue-400 bg-blue-500/10 border-blue-500/20",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((s, i) => {
        const Icon = s.icon;
        return (
          <Card key={i} className="border-border/80 shadow-2xs hover:shadow-xs transition-all duration-200">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{s.title}</CardTitle>
              <div className={`size-9 rounded-xl border flex items-center justify-center shrink-0 ${s.color}`}>
                <Icon className="size-4" />
              </div>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              <div className="flex items-baseline justify-between">
                <span className="text-3xl font-extrabold tracking-tight text-foreground">{s.value}</span>
                <Badge variant="outline" className="text-[11px] font-medium">{s.badge}</Badge>
              </div>
              <Progress value={100} className="h-1.5" />
              <p className="text-xs text-muted-foreground">{s.desc}</p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
