"use client";

import { CourseEnrollmentResource, CourseResource } from "@/modules/schools-training/types";
import { useTranslation } from "@/context/i18n-context";

interface CourseDetailSidebarProps {
  course: CourseResource;
  enrollments: CourseEnrollmentResource[];
  onEditCourse?: () => void;
}

export function CourseDetailSidebar({ course, enrollments, onEditCourse }: CourseDetailSidebarProps) {
  const { t } = useTranslation();
  const { level, status, is_public_to_members } = course.attributes;
  const total = enrollments.length;
  const completedCount = enrollments.filter((e) => e.attributes.status === "complete" || parseFloat(e.attributes.progress) >= 100).length;
  const notStartedCount = enrollments.filter((e) => e.attributes.status !== "complete" && (parseFloat(e.attributes.progress) || 0) === 0).length;
  const inProgressCount = Math.max(0, total - completedCount - notStartedCount);
  const avgProgress = total ? Math.round(enrollments.reduce((acc, e) => acc + (parseFloat(e.attributes.progress) || 0), 0) / total) : 0;

  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (Math.min(100, Math.max(0, avgProgress)) / 100) * circumference;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-border/70 bg-card p-5 space-y-3.5 shadow-2xs">
        <h3 className="text-sm font-bold text-foreground">{t("schools.detail.completion_card_title")}</h3>
        <div className="flex items-center gap-4">
          <div className="relative size-16 shrink-0 flex items-center justify-center">
            <svg className="size-16 -rotate-90" viewBox="0 0 64 64">
              <circle cx="32" cy="32" r={radius} fill="none" stroke="currentColor" strokeWidth="5" className="text-muted" />
              <circle cx="32" cy="32" r={radius} fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={dashOffset} className="text-emerald-600 dark:text-emerald-500 transition-all duration-500" />
            </svg>
            <span className="absolute text-xs font-bold text-foreground tabular-nums">{avgProgress}%</span>
          </div>
          <div className="min-w-0 space-y-1">
            <p className="text-xs text-foreground leading-snug">
              <strong className="font-bold">{t("schools.detail.completion_students_summary", { completed: completedCount, total })}</strong>{" "}
              {t("schools.detail.completion_students_label")}
            </p>
            <p className="text-[11px] text-muted-foreground">
              {t("schools.detail.completion_breakdown", { inProgress: inProgressCount, notStarted: notStartedCount })}
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-border/70 bg-card p-5 space-y-3.5 shadow-2xs">
        <h3 className="text-sm font-bold text-foreground">{t("schools.detail.settings_card_title")}</h3>
        <div className="space-y-2.5 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-muted-foreground">{t("schools.detail.settings_level")}</span>
            <span className="font-semibold text-foreground">{t(`schools.levels.${level}`)}</span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-muted-foreground">{t("schools.detail.settings_status")}</span>
            <span className={`font-semibold ${status === "active" ? "text-emerald-700 dark:text-emerald-400" : "text-muted-foreground"}`}>{t(`schools.status.${status}`)}</span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-muted-foreground">{t("schools.detail.settings_visibility")}</span>
            <span className="font-semibold text-foreground">{t(is_public_to_members ? "schools.card.public_to_members" : "schools.card.private_to_members")}</span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-muted-foreground">{t("schools.detail.settings_certificate")}</span>
            <span className="font-semibold text-foreground">{t("schools.detail.settings_certificate_auto")}</span>
          </div>
        </div>
        {onEditCourse && (
          <button type="button" onClick={onEditCourse} className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer pt-1 inline-block">
            {t("schools.detail.settings_edit")}
          </button>
        )}
      </div>
    </div>
  );
}
