"use client";

import { CourseEnrollmentResource, CourseLessonResource } from "@/modules/schools-training/types";
import { useTranslation } from "@/context/i18n-context";

interface CourseDetailKpisProps {
  lessons: CourseLessonResource[];
  enrollments: CourseEnrollmentResource[];
}

export function CourseDetailKpis({ lessons, enrollments }: CourseDetailKpisProps) {
  const { t } = useTranslation();

  const publishedCount = lessons.filter((l) => l.attributes.is_published).length;
  const totalDuration = lessons.reduce((acc, l) => acc + (l.attributes.duration_minutes || 0), 0);
  const completedCount = enrollments.filter(
    (e) => e.attributes.status === "complete" || parseFloat(e.attributes.progress) >= 100
  ).length;
  const avgProgress = enrollments.length
    ? Math.round(
        enrollments.reduce((acc, e) => acc + (parseFloat(e.attributes.progress) || 0), 0) /
          enrollments.length
      )
    : 0;
  const totalVideoViews = lessons.reduce((acc, l) => acc + (l.attributes.video_views_total || 0), 0);
  const maxUniqueViewers = lessons.reduce(
    (acc, l) => Math.max(acc, l.attributes.video_unique_viewers_count || 0),
    0
  );
  const certificatesCount = enrollments.filter((e) => Boolean(e.attributes.certificate)).length || completedCount;
  const progressWidth = Math.min(100, Math.max(0, avgProgress));

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 divide-y sm:divide-y-0 sm:divide-x divide-border/60 border-t border-border/60 bg-muted/10">
      <div className="p-4 flex flex-col justify-between gap-1">
        <span className="text-[11px] font-medium text-muted-foreground">{t("schools.detail.kpi_lessons")}</span>
        <span className="text-xl font-bold tracking-tight text-foreground tabular-nums">{lessons.length}</span>
        <span className="text-[11px] text-muted-foreground">{t("schools.detail.kpi_published_count", { count: publishedCount })}</span>
      </div>

      <div className="p-4 flex flex-col justify-between gap-1">
        <span className="text-[11px] font-medium text-muted-foreground">{t("schools.detail.kpi_total_duration")}</span>
        <span className="text-xl font-bold tracking-tight text-foreground tabular-nums">
          {totalDuration} {t("schools.lessons.minutes")}
        </span>
        <span className="text-[11px] text-muted-foreground">{t("schools.detail.kpi_of_video")}</span>
      </div>

      <div className="p-4 flex flex-col justify-between gap-1">
        <span className="text-[11px] font-medium text-muted-foreground">{t("schools.detail.kpi_students")}</span>
        <span className="text-xl font-bold tracking-tight text-foreground tabular-nums">{enrollments.length}</span>
        <span className="text-[11px] text-muted-foreground">{t("schools.detail.kpi_completed_count", { count: completedCount })}</span>
      </div>

      <div className="p-4 flex flex-col justify-between gap-1">
        <span className="text-[11px] font-medium text-muted-foreground">{t("schools.detail.kpi_avg_progress")}</span>
        <span className="text-xl font-bold tracking-tight text-foreground tabular-nums">{avgProgress}%</span>
        <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden mt-1">
          <div className="h-full rounded-full bg-emerald-600 dark:bg-emerald-500 transition-all duration-500" style={{ width: `${progressWidth}%` }} />
        </div>
      </div>

      <div className="p-4 flex flex-col justify-between gap-1">
        <span className="text-[11px] font-medium text-muted-foreground">{t("schools.detail.kpi_video_views")}</span>
        <span className="text-xl font-bold tracking-tight text-foreground tabular-nums">{totalVideoViews}</span>
        <span className="text-[11px] text-muted-foreground">{t("schools.detail.kpi_from_members", { count: maxUniqueViewers })}</span>
      </div>

      <div className="p-4 flex flex-col justify-between gap-1">
        <span className="text-[11px] font-medium text-muted-foreground">{t("schools.detail.kpi_certificates")}</span>
        <span className="text-xl font-bold tracking-tight text-foreground tabular-nums">{certificatesCount}</span>
        <span className="text-[11px] text-muted-foreground">{t("schools.detail.kpi_issued")}</span>
      </div>
    </div>
  );
}
