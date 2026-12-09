"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useTranslation } from "@/context/i18n-context";
import { AccuracyIndicator } from "./accuracy-indicator";
import { useDailyChallengeLeaderboard } from "../../hooks/useDailyChallengesQueries";
import { LeaderboardPeriod } from "../../types";

/** A church's ranking. Staff also see members who hide from the app ranking. */
export function ChallengeLeaderboard({ churchId }: { churchId?: number }) {
  const { t } = useTranslation();
  const [period, setPeriod] = useState<LeaderboardPeriod>("month");
  const { data, isLoading } = useDailyChallengeLeaderboard({ period, church_id: churchId, limit: 50 });
  const rows = data?.data ?? [];

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
        <CardTitle className="text-base">{t("daily_challenges.leaderboard.title")}</CardTitle>
        <ToggleGroup type="single" variant="outline" size="sm" value={period} onValueChange={(v) => v && setPeriod(v as LeaderboardPeriod)}>
          {(["week", "month", "all"] as const).map((p) => (
            <ToggleGroupItem key={p} value={p}>{t(`daily_challenges.leaderboard.periods.${p}`)}</ToggleGroupItem>
          ))}
        </ToggleGroup>
      </CardHeader>
      <CardContent className="px-0">
        {data?.meta.ranking_visible_to_members === false && (
          <p className="px-6 pb-3 text-sm text-muted-foreground">{t("daily_challenges.leaderboard.hidden_for_members")}</p>
        )}
        {isLoading ? (
          <div className="px-6"><Skeleton className="h-64 w-full" /></div>
        ) : rows.length === 0 ? (
          <p className="px-6 py-10 text-center text-sm text-muted-foreground">{t("daily_challenges.leaderboard.empty")}</p>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-6">#</TableHead>
                  <TableHead>{t("daily_challenges.leaderboard.member")}</TableHead>
                  <TableHead>{t("daily_challenges.leaderboard.points")}</TableHead>
                  <TableHead>{t("daily_challenges.leaderboard.correct")}</TableHead>
                  <TableHead>{t("daily_challenges.leaderboard.accuracy")}</TableHead>
                  <TableHead>{t("daily_challenges.leaderboard.streak")}</TableHead>
                  <TableHead className="pr-6">{t("daily_challenges.leaderboard.visibility")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((row) => (
                  <TableRow key={row.member_id}>
                    <TableCell className="pl-6 font-semibold tabular-nums">{row.rank}</TableCell>
                    <TableCell>{row.full_name}</TableCell>
                    <TableCell className="font-semibold tabular-nums">{row.points}</TableCell>
                    <TableCell className="tabular-nums">{row.correct_count}/{row.answered_count}</TableCell>
                    <TableCell>
                      <AccuracyIndicator correctCount={row.correct_count} answeredCount={row.answered_count} />
                    </TableCell>
                    <TableCell className="tabular-nums">{t("daily_challenges.leaderboard.streak_days", { count: row.current_streak })}</TableCell>
                    <TableCell className="pr-6">
                      <Badge variant={row.visible ? "secondary" : "outline"}>
                        {row.visible ? t("daily_challenges.leaderboard.visible") : t("daily_challenges.leaderboard.hidden")}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
