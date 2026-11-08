"use client";

import { CourseResource, CourseLessonResource, CourseEnrollmentResource } from "@/modules/schools-training/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, BookOpen, Clock, Users, Award } from "lucide-react";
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
  const { name, level, status } = course.attributes;

  const totalDuration = lessons.reduce((acc, l) => acc + (l.attributes.duration_minutes || 0), 0);
  const avgProgress = enrollments.length
    ? Math.round(enrollments.reduce((acc, e) => acc + (parseFloat(e.attributes.progress) || 0), 0) / enrollments.length)
    : 0;

  return (
    <div className="space-y-4">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => router.push(`/${locale}/schools-training`)}
        className="gap-1.5 text-xs text-muted-foreground hover:text-foreground -ml-2"
      >
        <ArrowLeft className="size-4" />
        {t("schools.detail.back")}
      </Button>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 rounded-xl border bg-card shadow-sm">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-xl font-bold tracking-tight text-foreground">{name}</h1>
            <Badge variant="outline" className="text-xs">
              {t(`schools.levels.${level}`)}
            </Badge>
            <Badge variant={status === "active" ? "default" : "secondary"} className="text-xs">
              {t(`schools.status.${status}`)}
            </Badge>
          </div>
          {course.attributes.description && (
            <p className="text-xs text-muted-foreground max-w-2xl leading-relaxed">
              {course.attributes.description}
            </p>
          )}
        </div>

        <div className="flex items-center gap-4 text-xs text-muted-foreground border-t md:border-t-0 md:border-l md:pl-6 pt-3 md:pt-0">
          <div className="flex items-center gap-1.5">
            <BookOpen className="size-4 text-primary" />
            <span>{t("schools.detail.lessons_count", { count: lessons.length })}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Clock className="size-4 text-primary" />
            <span>{totalDuration} min</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Users className="size-4 text-primary" />
            <span>{t("schools.detail.students_count", { count: enrollments.length })}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Award className="size-4 text-primary" />
            <span>{avgProgress}% {t("schools.detail.avg_progress")}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
