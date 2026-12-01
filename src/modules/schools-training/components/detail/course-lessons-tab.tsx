"use client";

import { CourseLessonResource } from "@/modules/schools-training/types";
import { Button } from "@/components/ui/button";
import { BookOpen, Plus } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import { CourseLessonRow } from "./course-lesson-row";

interface CourseLessonsTabProps {
  lessons: CourseLessonResource[];
  canCreate: boolean;
  canEdit: boolean;
  canDelete: boolean;
  onOpenCreate: () => void;
  onViewLesson: (lesson: CourseLessonResource) => void;
  onEditLesson: (lesson: CourseLessonResource) => void;
  onDeleteLesson: (lessonId: number | string) => void;
}

export function CourseLessonsTab({
  lessons,
  canCreate,
  canEdit,
  canDelete,
  onOpenCreate,
  onViewLesson,
  onEditLesson,
  onDeleteLesson,
}: CourseLessonsTabProps) {
  const { t } = useTranslation();
  const totalDuration = lessons.reduce((acc, l) => acc + (l.attributes.duration_minutes || 0), 0);

  return (
    <div className="space-y-4 min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-foreground">{t("schools.detail.program_title")}</h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            {t("schools.detail.program_subtitle", { lessons: lessons.length, minutes: totalDuration })}
          </p>
        </div>
        {canCreate && (
          <Button
            size="sm"
            onClick={onOpenCreate}
            className="gap-1.5 text-xs h-9 px-3.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold shrink-0"
          >
            <Plus className="size-4" />
            {t("schools.detail.add_lesson")}
          </Button>
        )}
      </div>

      <div className="rounded-2xl border border-border/70 bg-card p-3 space-y-2.5 shadow-2xs">
        {lessons.length === 0 ? (
          <div className="p-8 text-center">
            <BookOpen className="size-8 mx-auto text-muted-foreground mb-2" />
            <p className="text-xs text-muted-foreground">{t("schools.lessons.empty")}</p>
          </div>
        ) : (
          <div className="space-y-2">
            {lessons.map((l) => (
              <CourseLessonRow
                key={l.id}
                lesson={l}
                canEdit={canEdit}
                canDelete={canDelete}
                onView={onViewLesson}
                onEdit={onEditLesson}
                onDelete={onDeleteLesson}
              />
            ))}
          </div>
        )}

        {canCreate && (
          <button
            type="button"
            onClick={onOpenCreate}
            className="w-full py-2.5 rounded-xl border border-dashed border-border/80 hover:border-emerald-600/50 hover:bg-emerald-500/5 text-xs font-semibold text-emerald-700 dark:text-emerald-400 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <Plus className="size-3.5" />
            {t("schools.detail.add_next_lesson", { number: lessons.length + 1 })}
          </button>
        )}
      </div>
    </div>
  );
}
