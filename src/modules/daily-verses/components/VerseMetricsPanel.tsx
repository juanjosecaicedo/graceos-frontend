"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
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
import type { DailyVerseChurchStatsRow, DailyVerseViewStatsSummary } from "../types";

interface Props {
  views: DailyVerseViewStatsSummary;
  byChurch: DailyVerseChurchStatsRow[];
}

export function VerseMetricsPanel({ views, byChurch }: Props) {
  const { t } = useTranslation();

  const kpis = [
    { label: t("daily_verse.stats.unique_viewers"), value: views.unique_viewers },
    { label: t("daily_verse.stats.total_opens"), value: views.total_opens },
    { label: t("daily_verse.stats.story_1_opens"), value: views.story_1_total_opens },
    { label: t("daily_verse.stats.story_2_opens"), value: views.story_2_total_opens },
    {
      label: t("daily_verse.stats.completion_rate"),
      value: `${views.story_2_completion_rate}%`,
    },
    {
      label: t("daily_verse.stats.avg_video_progress"),
      value: `${views.avg_video_progress_percent}%`,
    },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {kpis.map((kpi) => (
          <Card key={kpi.label}>
            <CardContent className="pt-4">
              <p className="text-xs text-muted-foreground">{kpi.label}</p>
              <p className="text-2xl font-bold mt-1">{kpi.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {byChurch.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                {t("daily_verse.stats.by_church_chart")}
              </CardTitle>
            </CardHeader>
            <CardContent className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={byChurch.slice(0, 10)}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                  <XAxis dataKey="church_name" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar
                    dataKey="unique_viewers"
                    name={t("daily_verse.stats.unique_viewers")}
                    fill="var(--primary)"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="total_opens"
                    name={t("daily_verse.stats.total_opens")}
                    fill="#60a5fa"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                {t("daily_verse.stats.by_church_table")}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0 overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("daily_verse.table.church")}</TableHead>
                    <TableHead className="text-right">
                      {t("daily_verse.stats.unique_viewers")}
                    </TableHead>
                    <TableHead className="text-right">
                      {t("daily_verse.stats.total_opens")}
                    </TableHead>
                    <TableHead className="text-right">
                      {t("daily_verse.stats.avg_video_progress")}
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {byChurch.map((row) => (
                    <TableRow key={row.church_id ?? "none"}>
                      <TableCell className="font-medium">{row.church_name}</TableCell>
                      <TableCell className="text-right">{row.unique_viewers}</TableCell>
                      <TableCell className="text-right">{row.total_opens}</TableCell>
                      <TableCell className="text-right">
                        {row.avg_video_progress_percent}%
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

