"use client";

import { Eye, Layers, PlayCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTranslation } from "@/context/i18n-context";
import type { DailyVerseViewStatsSummary } from "../../types";

function ProgressBar({ value }: { value: number }) {
  const width = Math.min(Math.max(value, 0), 100);
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
      <div className="h-full rounded-full bg-primary transition-all duration-300" style={{ width: `${width}%` }} />
    </div>
  );
}

export function VerseOverviewGrid({ views }: { views: DailyVerseViewStatsSummary }) {
  const { t } = useTranslation();
  const ratio = views.unique_viewers > 0 ? (views.total_opens / views.unique_viewers).toFixed(1) : "0.0";

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">{t("daily_verse.stats.reach_title")}</CardTitle>
          <Eye className="size-4 text-primary" aria-hidden="true" />
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-baseline justify-between gap-2">
            <div>
              <p className="text-3xl font-bold tabular-nums tracking-tight">{views.unique_viewers.toLocaleString()}</p>
              <p className="text-xs text-muted-foreground">{t("daily_verse.stats.unique_viewers")}</p>
            </div>
            <div className="text-right">
              <p className="text-lg font-semibold tabular-nums">{views.total_opens.toLocaleString()}</p>
              <p className="text-xs text-muted-foreground">{t("daily_verse.stats.total_opens")}</p>
            </div>
          </div>
          <p className="border-t pt-2 text-xs tabular-nums text-muted-foreground">
            {t("daily_verse.stats.opens_per_viewer", { ratio })}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">{t("daily_verse.stats.story_funnel_title")}</CardTitle>
          <Layers className="size-4 text-primary" aria-hidden="true" />
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-baseline justify-between gap-2">
            <div>
              <p className="text-3xl font-bold tabular-nums tracking-tight">{views.story_2_completion_rate}%</p>
              <p className="text-xs text-muted-foreground">{t("daily_verse.stats.completion_rate")}</p>
            </div>
            <div className="flex items-center gap-3 text-right text-xs tabular-nums">
              <div>
                <p className="text-sm font-semibold">{views.story_1_total_opens.toLocaleString()}</p>
                <p className="text-muted-foreground">{t("daily_verse.stats.story_1_opens")}</p>
              </div>
              <div>
                <p className="text-sm font-semibold">{views.story_2_total_opens.toLocaleString()}</p>
                <p className="text-muted-foreground">{t("daily_verse.stats.story_2_opens")}</p>
              </div>
              {views.story_3_total_opens !== undefined && (
                <div>
                  <p className="text-sm font-semibold">{views.story_3_total_opens.toLocaleString()}</p>
                  <p className="text-muted-foreground">{t("daily_verse.stats.story_3_opens")}</p>
                </div>
              )}
            </div>
          </div>
          <ProgressBar value={views.story_2_completion_rate} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">{t("daily_verse.stats.video_engagement_title")}</CardTitle>
          <PlayCircle className="size-4 text-primary" aria-hidden="true" />
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <p className="text-3xl font-bold tabular-nums tracking-tight">{views.avg_video_progress_percent}%</p>
            <p className="text-xs text-muted-foreground">{t("daily_verse.stats.avg_video_progress")}</p>
          </div>
          <div className="space-y-1.5">
            <ProgressBar value={views.avg_video_progress_percent} />
            <p className="text-xs text-muted-foreground">{t("daily_verse.stats.avg_progress_hint")}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
