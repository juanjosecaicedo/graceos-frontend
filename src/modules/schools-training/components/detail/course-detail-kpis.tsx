"use client"

import { Award, BookOpen, Clock, Eye, GraduationCap, TrendingUp } from "lucide-react"
import { StatCard, StatCardsGrid } from "@/components/stats"
import { useTranslation } from "@/context/i18n-context"
import type { CourseEnrollmentResource, CourseLessonResource } from "@/modules/schools-training/types"

interface CourseDetailKpisProps {
  lessons: CourseLessonResource[]
  enrollments: CourseEnrollmentResource[]
}

export function CourseDetailKpis({ lessons, enrollments }: CourseDetailKpisProps) {
  const { t } = useTranslation()

  const publishedCount = lessons.filter((l) => l.attributes.is_published).length
  const totalDuration = lessons.reduce((acc, l) => acc + (l.attributes.duration_minutes || 0), 0)
  const completedCount = enrollments.filter(
    (e) => e.attributes.status === "complete" || parseFloat(e.attributes.progress) >= 100
  ).length
  const avgProgress = enrollments.length
    ? Math.round(
        enrollments.reduce((acc, e) => acc + (parseFloat(e.attributes.progress) || 0), 0) /
          enrollments.length
      )
    : 0
  const totalVideoViews = lessons.reduce((acc, l) => acc + (l.attributes.video_views_total || 0), 0)
  const maxUniqueViewers = lessons.reduce(
    (acc, l) => Math.max(acc, l.attributes.video_unique_viewers_count || 0),
    0
  )
  const certificatesCount = enrollments.filter((e) => Boolean(e.attributes.certificate)).length || completedCount

  return (
    <StatCardsGrid
      skeletonCount={6}
      className="border-t border-border/60 bg-muted/10 p-3 sm:p-4 @[640px]:grid-cols-3 @[960px]:grid-cols-6"
    >
      <StatCard
        icon={BookOpen}
        label={t("schools.detail.kpi_lessons")}
        value={lessons.length}
        valueClassName="text-2xl"
        note={t("schools.detail.kpi_published_count", { count: publishedCount })}
      />
      <StatCard
        icon={Clock}
        label={t("schools.detail.kpi_total_duration")}
        value={`${totalDuration} ${t("schools.lessons.minutes")}`}
        valueClassName="text-2xl"
        note={t("schools.detail.kpi_of_video")}
      />
      <StatCard
        icon={GraduationCap}
        label={t("schools.detail.kpi_students")}
        value={enrollments.length}
        valueClassName="text-2xl"
        note={t("schools.detail.kpi_completed_count", { count: completedCount })}
      />
      <StatCard
        icon={TrendingUp}
        label={t("schools.detail.kpi_avg_progress")}
        value={`${avgProgress}%`}
        tone="positive"
        valueClassName="text-2xl"
      />
      <StatCard
        icon={Eye}
        label={t("schools.detail.kpi_video_views")}
        value={totalVideoViews}
        valueClassName="text-2xl"
        note={t("schools.detail.kpi_from_members", { count: maxUniqueViewers })}
      />
      <StatCard
        icon={Award}
        label={t("schools.detail.kpi_certificates")}
        value={certificatesCount}
        valueClassName="text-2xl"
        note={t("schools.detail.kpi_issued")}
      />
    </StatCardsGrid>
  )
}
