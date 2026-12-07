"use client";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useTranslation } from "@/context/i18n-context";
import { LeagueGroupRow } from "../../types";

const COLUMNS = ["group", "division", "church", "members", "leader", "points"] as const;

/** Every league group of the week with who goes first. */
export function LeagueGroupsTable({ groups }: { groups: LeagueGroupRow[] }) {
  const { t } = useTranslation();

  if (groups.length === 0) {
    return (
      <Empty className="border">
        <EmptyHeader>
          <EmptyTitle>{t("daily_challenges.game.leagues.empty_title")}</EmptyTitle>
          <EmptyDescription>{t("daily_challenges.game.leagues.empty_description")}</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <Card className="overflow-x-auto py-0">
      <Table className="min-w-[760px]">
        <TableHeader>
          <TableRow>
            {COLUMNS.map((c) => <TableHead key={c}>{t(`daily_challenges.game.leagues.columns.${c}`)}</TableHead>)}
          </TableRow>
        </TableHeader>
        <TableBody>
          {groups.map((g) => (
            <TableRow key={g.id}>
              <TableCell className="font-medium">{`${g.division_name} · ${g.number}`}</TableCell>
              <TableCell><Badge variant="outline">{g.division_name}</Badge></TableCell>
              <TableCell>{g.church_name ?? t("daily_challenges.game.leagues.all_churches")}</TableCell>
              <TableCell className="tabular-nums">{g.members_count}</TableCell>
              <TableCell>{g.leader_name ?? "—"}</TableCell>
              <TableCell className="tabular-nums">
                {g.leader_points === null ? "—" : t("daily_challenges.game.missions.points", { points: g.leader_points })}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  );
}
