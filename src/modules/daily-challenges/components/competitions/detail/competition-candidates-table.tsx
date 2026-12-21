"use client";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import UserAvatar from "@/components/user-avatar";
import { useTranslation } from "@/context/i18n-context";
import { useCompetitionActions } from "../../../hooks/useCompetitionActions";
import { CompetitionCandidate } from "../../../types";
import { CandidateRemoveButton } from "./candidate-remove-button";

const COLUMNS = ["candidate", "pitch", "votes", "points", "status", "actions"] as const;

interface Props {
  competitionId: string;
  candidates: CompetitionCandidate[];
  canManage: boolean;
}

/** Candidates of one group, ordered by votes, with a bar against the leader. */
export function CompetitionCandidatesTable({ competitionId, candidates, canManage }: Props) {
  const { t } = useTranslation();
  const { removeCandidate } = useCompetitionActions(competitionId);
  const top = Math.max(1, ...candidates.map((c) => c.votes));
  const k = (key: string, params?: Record<string, string | number>) => t(`daily_challenges.competitions.candidates.${key}`, params);

  if (candidates.length === 0) {
    return <Card className="p-8 text-center text-sm text-muted-foreground">{k("empty")}</Card>;
  }

  return (
    <Card className="overflow-x-auto py-0">
      <Table className="min-w-[860px]">
        <TableHeader>
          <TableRow>{COLUMNS.map((col) => <TableHead key={col}>{k(`columns.${col}`)}</TableHead>)}</TableRow>
        </TableHeader>
        <TableBody>
          {candidates.map((c) => {
            const status = c.status === "applied" ? (c.in_seats ? "in_seats" : "applied") : c.status;
            return (
              <TableRow key={c.id}>
                <TableCell>
                  <div className="flex items-center gap-2.5">
                    <UserAvatar name={c.name} avatar={c.avatar_url ?? undefined} className="size-8" />
                    <span className="font-medium">{c.name}</span>
                  </div>
                </TableCell>
                <TableCell className="max-w-64 truncate text-muted-foreground">{c.pitch ? `«${c.pitch}»` : k("no_pitch")}</TableCell>
                <TableCell>
                  <div className="flex w-36 items-center gap-2">
                    <span className="h-1.5 flex-1 rounded-full bg-muted">
                      <span className="block h-full rounded-full bg-primary" style={{ width: `${Math.round((c.votes / top) * 100)}%` }} />
                    </span>
                    <span className="w-8 text-right font-semibold tabular-nums">{c.votes}</span>
                  </div>
                </TableCell>
                <TableCell className="tabular-nums">{k("points", { count: c.points })}</TableCell>
                <TableCell>
                  <Badge variant={status === "elected" || status === "in_seats" ? "default" : "outline"}>{k(`status.${status}`)}</Badge>
                </TableCell>
                <TableCell>
                  {canManage && c.status !== "removed" && (
                    <CandidateRemoveButton name={c.name} disabled={removeCandidate.isPending} onConfirm={() => removeCandidate.mutate(c.id)} />
                  )}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </Card>
  );
}
