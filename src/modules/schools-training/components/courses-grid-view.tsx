"use client";

import { CourseResource } from "@/modules/schools-training/types";
import { CourseCard } from "./course-card";
import { Skeleton } from "@/components/ui/skeleton";
import { GraduationCap } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";

interface CoursesGridViewProps {
  courses: CourseResource[];
  isLoading: boolean;
  canEdit: boolean;
  canDelete: boolean;
  onEdit: (course: CourseResource) => void;
  onDelete: (id: string | number) => void;
  onSelect: (course: CourseResource) => void;
}

export function CoursesGridView({
  courses,
  isLoading,
  canEdit,
  canDelete,
  onEdit,
  onDelete,
  onSelect,
}: CoursesGridViewProps) {
  const { t } = useTranslation();

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <Skeleton key={i} className="h-48 rounded-xl" />
        ))}
      </div>
    );
  }

  if (courses.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center border rounded-xl bg-card">
        <GraduationCap className="size-10 text-muted-foreground mb-3" />
        <h3 className="text-base font-semibold text-foreground">{t("schools.empty.title")}</h3>
        <p className="text-xs text-muted-foreground mt-1 max-w-sm">{t("schools.empty.description")}</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {courses.map((course) => (
        <CourseCard
          key={course.id}
          course={course}
          onEdit={canEdit ? onEdit : undefined}
          onDelete={canDelete ? onDelete : undefined}
          onSelect={onSelect}
        />
      ))}
    </div>
  );
}

