"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useTranslation } from "@/context/i18n-context";
import { GroupCompetitionAttributes } from "../../types";
import { formatDay } from "./competition-dates";

/** Table of the churches or cells of a competition; with representatives, their names and points. */
export function CompetitionStandings({ competition: c }: { competition: GroupCompetitionAttributes }) {
  const { t, locale } = useTranslation();
  const k = (key: string, params?: Record<string, string | number>) => t(`daily_challenges.competitions.standings.${key}`, params);
  const rows = c.standings ?? [];
  const streak = c.scope === "cells" && !c.has_representatives;
  const columns = ["rank", `unit_${c.scope}`, c.has_representatives ? "representatives" : "members", "today", ...(streak ? ["streak"] : []), "score"];
  const scoring = c.has_representatives ? k("scoring_reps", { unit: t(`daily_challenges.competitions.unit.${c.scope}`) }) : t(`daily_challenges.competitions.scoring_hint.${c.scoring}`);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{k("heading")}</CardTitle>
        <CardDescription>
          {c.stage === "active" || c.stage === "finished" ? scoring : `${k("starts", { date: formatDay(c.starts_on, locale, { day: "numeric", month: "long" }) })} ${scoring}`}
          {c.prize ? ` · ${t("daily_challenges.competitions.prize", { prize: c.prize })}` : ""}
        </CardDescription>
      </CardHeader>
      <CardContent className="overflow-x-auto">
        {rows.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">{k("empty")}</p>
        ) : (
          <Table className="min-w-[720px]">
            <TableHeader>
              <TableRow>{columns.map((col) => <TableHead key={col}>{k(col)}</TableHead>)}</TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.unit_id}>
                  <TableCell className="font-semibold tabular-nums">{row.rank}</TableCell>
                  <TableCell className="font-medium">{row.name}</TableCell>
                  <TableCell className={c.has_representatives ? "text-sm" : "tabular-nums"}>
                    {c.has_representatives
                      ? (row.representatives ?? []).map((r) => k("rep_points", { name: r.name, count: r.points })).join(", ") || "—"
                      : row.members_count}
                  </TableCell>
                  <TableCell className="tabular-nums">
                    {`${row.answered_today} / ${c.has_representatives ? row.representatives?.length ?? 0 : row.members_count}`}
                  </TableCell>
                  {streak && <TableCell>{k("days", { count: row.group_streak ?? 0 })}</TableCell>}
                  <TableCell className="font-semibold tabular-nums">{row.score}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
