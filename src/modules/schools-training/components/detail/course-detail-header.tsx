"use client";

import { CourseResource, CourseLessonResource, CourseEnrollmentResource } from "@/modules/schools-training/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, BookOpen, Clock, Users, Award, PlayCircle, UserCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslation } from "@/context/i18n-context";

interface CourseDetailHeaderProps {
  course: CourseResource;
  lessons: CourseLessonResource[];
  enrollments: CourseEnrollmentResource[];
}

export function CourseDetailHeader({ course, lessons, enrollments }: CourseDetailHeaderProps) {
  const router = useRouter();
  const { t, locale } = useTranslation();
  const { name, level, status, tutors = [] } = course.attributes;

  const totalDuration = lessons.reduce((acc, l) => acc + (l.attributes.duration_minutes || 0), 0);
  const totalVideoViews = lessons.reduce((acc, l) => acc + (l.attributes.video_views_total || 0), 0);
  const avgProgress = enrollments.length
    ? Math.round(enrollments.reduce((acc, e) => acc + (parseFloat(e.attributes.progress) || 0), 0) / enrollments.length)
    : 0;

  return (
    <div className="space-y-4 min-w-0">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => router.push(`/${locale}/schools-training`)}
        className="gap-1.5 text-xs text-muted-foreground hover:text-foreground -ml-2"
      >
        <ArrowLeft className="size-4 shrink-0" />
        {t("schools.detail.back")}
      </Button>

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-4 sm:p-5 rounded-xl border bg-card shadow-sm min-w-0">
        <div className="space-y-1.5 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-foreground break-words">{name}</h2>
            <Badge variant="outline" className="text-xs">{t(`schools.levels.${level}`)}</Badge>
            <Badge variant={status === "active" ? "default" : "secondary"} className="text-xs">{t(`schools.status.${status}`)}</Badge>
          </div>
          {course.attributes.description && (
            <p className="text-xs text-muted-foreground max-w-2xl leading-relaxed break-words">{course.attributes.description}</p>
          )}
          {tutors.length > 0 && (
            <div className="flex items-center gap-1.5 flex-wrap pt-1 text-xs text-muted-foreground">
              <UserCheck className="size-3.5 text-primary shrink-0" />
              <span className="font-medium">{t("schools.detail.tutors_label")}:</span>
              {tutors.map((tutor) => (
                <Badge key={tutor.id} variant="secondary" className="text-[11px] font-normal">{tutor.full_name}</Badge>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-x-5 gap-y-2.5 text-xs text-muted-foreground border-t lg:border-t-0 lg:border-l lg:pl-6 pt-3 lg:pt-0 shrink-0">
          <div className="flex items-center gap-1.5 min-w-0">
            <BookOpen className="size-4 text-primary shrink-0" />
            <span className="truncate">{t("schools.detail.lessons_count", { count: lessons.length })}</span>
          </div>
          <div className="flex items-center gap-1.5 min-w-0">
            <Clock className="size-4 text-primary shrink-0" />
            <span className="truncate">{totalDuration} {t("schools.lessons.minutes")}</span>
          </div>
          <div className="flex items-center gap-1.5 min-w-0">
            <Users className="size-4 text-primary shrink-0" />
            <span className="truncate">{t("schools.detail.students_count", { count: enrollments.length })}</span>
          </div>
          <div className="flex items-center gap-1.5 min-w-0">
            <Award className="size-4 text-primary shrink-0" />
            <span className="truncate">{avgProgress}% {t("schools.detail.avg_progress")}</span>
          </div>
          <div className="flex items-center gap-1.5 min-w-0">
            <PlayCircle className="size-4 text-primary shrink-0" />
            <span className="truncate">{t("schools.detail.total_video_views", { count: totalVideoViews })}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
