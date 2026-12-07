"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useTranslation } from "@/context/i18n-context";
import { useGroupCompetition } from "../../hooks/useChallengeGameQueries";

const COLUMNS = ["rank", "group", "leader", "members", "today", "streak", "score"] as const;

/** The table of cells of one competition. */
export function CompetitionStandings({ id }: { id: string }) {
  const { t } = useTranslation();
  const { data, isLoading } = useGroupCompetition(id);
  const c = data?.data.attributes;

  if (isLoading || !c) return <Skeleton className="h-64 w-full rounded-xl" />;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{`${c.name} · ${c.church_name ?? ""}`}</CardTitle>
        <CardDescription>
          {t(`daily_challenges.competitions.scoring_hint.${c.scoring}`)}
          {c.prize ? ` · ${t("daily_challenges.competitions.prize", { prize: c.prize })}` : ""}
        </CardDescription>
      </CardHeader>
      <CardContent className="overflow-x-auto">
        <Table className="min-w-[720px]">
          <TableHeader>
            <TableRow>
              {COLUMNS.map((col) => <TableHead key={col}>{t(`daily_challenges.competitions.standings.${col}`)}</TableHead>)}
            </TableRow>
          </TableHeader>
          <TableBody>
            {(c.standings ?? []).map((row) => (
              <TableRow key={row.small_group_id}>
                <TableCell className="font-semibold tabular-nums">{row.rank}</TableCell>
                <TableCell className="font-medium">{row.name}</TableCell>
                <TableCell>{row.leader_name ?? "—"}</TableCell>
                <TableCell className="tabular-nums">{row.members_count}</TableCell>
                <TableCell className="tabular-nums">{`${row.answered_today} / ${row.members_count}`}</TableCell>
                <TableCell>{t("daily_challenges.competitions.standings.days", { count: row.group_streak })}</TableCell>
                <TableCell className="font-semibold tabular-nums">{row.score}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
