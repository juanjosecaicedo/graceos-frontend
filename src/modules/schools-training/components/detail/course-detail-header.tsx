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
  const { t } = useTranslation();
  const { name, level, status } = course.attributes;

  const totalDuration = lessons.reduce((acc, l) => acc + (l.attributes.duration_minutes || 0), 0);
  const avgProgress = enrollments.length
    ? Math.round(enrollments.reduce((acc, e) => acc + (parseFloat(e.attributes.progress) || 0), 0) / enrollments.length)
    : 0;

  return (
    <div className="space-y-4">
      <Button variant="ghost" size="sm" onClick={() => router.push("/schools-training")} className="gap-1.5 text-xs text-muted-foreground hover:text-foreground -ml-2">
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

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center shrink-0">
          <div className="p-2.5 rounded-lg bg-muted/40 border">
            <BookOpen className="size-4 mx-auto text-primary mb-1" />
            <p className="text-xs text-muted-foreground">{t("schools.detail.lessons_count", { count: lessons.length })}</p>
          </div>
          <div className="p-2.5 rounded-lg bg-muted/40 border">
            <Clock className="size-4 mx-auto text-amber-500 mb-1" />
            <p className="text-xs text-muted-foreground">{totalDuration} min</p>
          </div>
          <div className="p-2.5 rounded-lg bg-muted/40 border">
            <Users className="size-4 mx-auto text-blue-500 mb-1" />
            <p className="text-xs text-muted-foreground">{t("schools.detail.enrolled_count", { count: enrollments.length })}</p>
          </div>
          <div className="p-2.5 rounded-lg bg-muted/40 border">
            <Award className="size-4 mx-auto text-emerald-500 mb-1" />
            <p className="text-xs text-muted-foreground">{avgProgress}% avg</p>
          </div>
        </div>
      </div>
    </div>
  );
}

