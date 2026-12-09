"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useTranslation } from "@/context/i18n-context";
import { GroupCompetitionResource } from "../../types";
import { formatDay, stageNote, unitsCount } from "./competition-dates";
import { CompetitionStageBadge } from "./competition-stage-badge";
import { CompetitionThumb } from "./competition-thumb";

const COLUMNS = ["name", "scope", "stage", "period", "representatives", "leader", "actions"] as const;

/** Every competition with its scope, stage, dates and who leads; "Ver" opens its detail. */
export function CompetitionListTable({ competitions }: { competitions: GroupCompetitionResource[] }) {
  const { t, locale } = useTranslation();
  const k = (key: string, params?: Record<string, string | number>) => t(`daily_challenges.competitions.${key}`, params);

  return (
    <Card className="overflow-x-auto py-0">
      <Table className="min-w-[960px]">
        <TableHeader>
          <TableRow>{COLUMNS.map((c) => <TableHead key={c}>{k(`columns.${c}`)}</TableHead>)}</TableRow>
        </TableHeader>
        <TableBody>
          {competitions.map(({ id, attributes: c }) => {
            const [note, params] = stageNote(c, locale);
            const sub = c.scope === "churches"
              ? k("list.sub_churches", { count: unitsCount(c) })
              : k("list.sub_cells", { church: c.church_name ?? "—", count: unitsCount(c) });
            return (
              <TableRow key={id}>
                <TableCell>
                  <Link href={`/${locale}/daily-challenges/competitions/${id}`} className="flex items-center gap-3">
                    <CompetitionThumb name={c.name} url={c.image_url} />
                    <span className="flex flex-col">
                      <span className="font-medium">{c.name}</span>
                      <span className="text-xs text-muted-foreground">{sub}</span>
                    </span>
                  </Link>
                </TableCell>
                <TableCell>{k(`scope.${c.scope}`)}</TableCell>
                <TableCell>
                  <div className="flex flex-col items-start gap-1">
                    <CompetitionStageBadge stage={c.stage} />
                    <span className="text-xs text-muted-foreground">{k(`stage_note.${note}`, params)}</span>
                  </div>
                </TableCell>
                <TableCell className="whitespace-nowrap">{`${formatDay(c.starts_on, locale)} – ${formatDay(c.ends_on, locale)}`}</TableCell>
                <TableCell>
                  {c.has_representatives ? k(`list.reps_${c.scope}`, { count: c.seats }) : k("list.no_reps")}
                </TableCell>
                <TableCell>
                  {c.winner_name ?? (c.leader ? `${c.leader.name} · ${c.leader.score}` : c.stage === "draft" ? "—" : k("list.not_started"))}
                </TableCell>
                <TableCell>
                  <Button variant="outline" size="sm" asChild>
                    <Link href={`/${locale}/daily-challenges/competitions/${id}`}>{k("list.view")}</Link>
                  </Button>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </Card>
  );
}
