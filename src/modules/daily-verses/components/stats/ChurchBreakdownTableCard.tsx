"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useTranslation } from "@/context/i18n-context";
import type { DailyVerseChurchStatsRow } from "../../types";

export function ChurchBreakdownTableCard({ byChurch }: { byChurch: DailyVerseChurchStatsRow[] }) {
  const { t } = useTranslation();

  return (
    <Card className="flex flex-col">
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
        <CardTitle className="text-base font-semibold">
          {t("daily_verse.stats.by_church_table")}
        </CardTitle>
        <span className="rounded-md bg-muted px-2 py-0.5 text-xs font-medium tabular-nums text-muted-foreground">
          {t("daily_verse.stats.churches_count", { count: byChurch.length })}
        </span>
      </CardHeader>
      <CardContent className="max-h-80 overflow-auto p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("daily_verse.table.church")}</TableHead>
              <TableHead className="text-right">{t("daily_verse.stats.unique_viewers")}</TableHead>
              <TableHead className="text-right">{t("daily_verse.stats.total_opens")}</TableHead>
              <TableHead className="text-right">
                {t("daily_verse.stats.avg_video_progress")}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {byChurch.map((row) => {
              const pct = Math.min(Math.max(row.avg_video_progress_percent, 0), 100);
              return (
                <TableRow key={row.church_id ?? "none"}>
                  <TableCell className="max-w-[180px] truncate font-medium" title={row.church_name}>
                    {row.church_name}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {row.unique_viewers.toLocaleString()}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {row.total_opens.toLocaleString()}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    <div className="inline-flex items-center justify-end gap-2">
                      <div className="hidden h-1.5 w-12 overflow-hidden rounded-full bg-muted sm:block">
                        <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
                      </div>
                      <span>{row.avg_video_progress_percent}%</span>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
