"use client";

import { CoursesGlobalMetrics } from "@/modules/schools-training/types";
import { useTranslation } from "@/context/i18n-context";
import { Skeleton } from "@/components/ui/skeleton";

interface CourseStatsProps {
  metrics: CoursesGlobalMetrics;
  isLoading?: boolean;
}

export function CourseStats({ metrics, isLoading }: CourseStatsProps) {
  const { t } = useTranslation();

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-28 rounded-2xl" />
        ))}
      </div>
    );
  }

  const completionWidth = Math.min(100, Math.max(0, metrics.avgCompletion));

  return (
    <div className="rounded-2xl border border-border/70 bg-card shadow-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-border/60 overflow-hidden">
      <div className="p-5 flex flex-col justify-between gap-1.5">
        <span className="text-xs font-medium text-muted-foreground">
          {t("schools.stats.catalog_courses")}
        </span>
        <span className="text-3xl font-bold tracking-tight text-foreground tabular-nums">
          {metrics.totalCourses}
        </span>
        <span className="text-xs text-muted-foreground">
          {t("schools.stats.active_and_inactive", {
            active: metrics.activeCourses,
            inactive: metrics.inactiveCourses,
          })}
        </span>
      </div>

      <div className="p-5 flex flex-col justify-between gap-1.5">
        <span className="text-xs font-medium text-muted-foreground">
          {t("schools.stats.enrolled_students")}
        </span>
        <span className="text-3xl font-bold tracking-tight text-foreground tabular-nums">
          {metrics.totalStudents}
        </span>
        <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
          {t("schools.stats.enrolled_this_month", { count: metrics.studentsThisMonth })}
        </span>
      </div>

      <div className="p-5 flex flex-col justify-between gap-1.5">
        <span className="text-xs font-medium text-muted-foreground">
          {t("schools.stats.published_lessons")}
        </span>
        <span className="text-3xl font-bold tracking-tight text-foreground tabular-nums">
          {metrics.publishedLessons}
        </span>
        <span className="text-xs text-muted-foreground">
          {t("schools.stats.in_courses", { count: metrics.coursesWithLessons })}
        </span>
      </div>

      <div className="p-5 flex flex-col justify-between gap-1.5">
        <span className="text-xs font-medium text-muted-foreground">
          {t("schools.stats.avg_completion")}
        </span>
        <span className="text-3xl font-bold tracking-tight text-foreground tabular-nums">
          {metrics.avgCompletion}%
        </span>
        <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden mt-1">
          <div
            className="h-full rounded-full bg-emerald-600 dark:bg-emerald-500 transition-all duration-500"
            style={{ width: `${completionWidth}%` }}
          />
        </div>
      </div>
    </div>
  );
}
