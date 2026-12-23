"use client"

import { Award, BookOpen, GraduationCap, PlayCircle } from "lucide-react"
import { StatCard, StatCardsGrid } from "@/components/stats"
import { useTranslation } from "@/context/i18n-context"
import type { CoursesGlobalMetrics } from "@/modules/schools-training/types"

interface CourseStatsProps {
  metrics: CoursesGlobalMetrics
  isLoading?: boolean
}

export function CourseStats({ metrics, isLoading }: CourseStatsProps) {
  const { t } = useTranslation()

  return (
    <StatCardsGrid isLoading={isLoading} skeletonCount={4}>
      <StatCard
        icon={BookOpen}
        label={t("schools.stats.catalog_courses")}
        value={metrics.totalCourses}
        note={t("schools.stats.active_and_inactive", {
          active: metrics.activeCourses,
          inactive: metrics.inactiveCourses,
        })}
      />
      <StatCard
        icon={GraduationCap}
        label={t("schools.stats.enrolled_students")}
        value={metrics.totalStudents}
        tone="positive"
        highlight={t("schools.stats.enrolled_this_month", { count: metrics.studentsThisMonth })}
      />
      <StatCard
        icon={PlayCircle}
        label={t("schools.stats.published_lessons")}
        value={metrics.publishedLessons}
        note={t("schools.stats.in_courses", { count: metrics.coursesWithLessons })}
      />
      <StatCard
        icon={Award}
        label={t("schools.stats.avg_completion")}
        value={`${metrics.avgCompletion}%`}
        tone="positive"
      />
    </StatCardsGrid>
  )
}
