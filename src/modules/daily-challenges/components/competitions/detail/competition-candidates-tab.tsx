"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/context/i18n-context";
import { useCompetitionCandidates } from "../../../hooks/useCompetitionDetailQueries";
import { GroupCompetitionResource } from "../../../types";
import { formatDay } from "../competition-dates";
import { CompetitionCandidatesTable } from "./competition-candidates-table";

/** Applications and live votes of one church or cell, with totals of the whole competition. */
export function CompetitionCandidatesTab({ competition }: { competition: GroupCompetitionResource }) {
  const { t, locale } = useTranslation();
  const { id, attributes: c } = competition;
  const [unitId, setUnitId] = useState<number | null>(null);
  const { data, isLoading } = useCompetitionCandidates(id, unitId);
  const k = (key: string, params?: Record<string, string | number>) => t(`daily_challenges.competitions.candidates.${key}`, params);

  if (isLoading || !data) return <Skeleton className="h-72 w-full rounded-xl" />;

  const { units, totals, candidates } = data.data;
  const current = units.find((u) => u.id === (unitId ?? data.data.unit_id));
  const kpis = [
    { key: "candidates", value: totals.candidates },
    { key: "voters", value: `${totals.voters} / ${totals.members}` },
    { key: "votes", value: totals.votes },
    { key: "seats", value: c.seats * units.length },
  ];
  const notice = c.stage === "voting"
    ? k("voting_notice", { date: formatDay(c.voting_end_on, locale, { weekday: "short", day: "numeric", month: "long" }) })
    : c.elected_at ? k("elected_notice") : k("applications_notice");

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <Select value={current ? String(current.id) : undefined} onValueChange={(v) => setUnitId(Number(v))}>
          <SelectTrigger className="w-64" aria-label={k(`unit_${c.scope}`)}><SelectValue placeholder={k(`unit_${c.scope}`)} /></SelectTrigger>
          <SelectContent>
            {units.map((u) => (
              <SelectItem key={u.id} value={String(u.id)}>{`${u.name} · ${k("unit_count", { count: u.candidates_count })}`}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <p className="text-sm text-muted-foreground">{notice}</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => (
          <Card key={kpi.key} className="py-4">
            <CardContent className="flex flex-col gap-1 px-4">
              <span className="text-sm text-muted-foreground">{k(`kpis.${kpi.key}`)}</span>
              <span className="text-2xl font-semibold tabular-nums">{kpi.value}</span>
            </CardContent>
          </Card>
        ))}
      </div>
      <CompetitionCandidatesTable competitionId={id} candidates={candidates} canManage={c.can_manage && c.stage !== "finished"} />
      <p className="text-xs text-muted-foreground">{k("remove_hint", { count: c.seats })}</p>
    </div>
  );
}
