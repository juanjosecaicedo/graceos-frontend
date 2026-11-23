"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Clock, Video } from "lucide-react";
import { CourseLessonResource, CourseLessonProgressResource } from "@/modules/schools-training/types";
import { useProgressMutations } from "@/modules/schools-training/hooks/useProgressMutations";
import { useTranslation } from "@/context/i18n-context";

interface CourseLessonProgressRowProps {
  lesson: CourseLessonResource;
  enrollmentId: number;
  progressRecord?: CourseLessonProgressResource;
}

export function CourseLessonProgressRow({
  lesson,
  enrollmentId,
  progressRecord,
}: CourseLessonProgressRowProps) {
  const { t } = useTranslation();
  const { create, destroy, isLoading } = useProgressMutations();
  const isCompleted = Boolean(progressRecord?.attributes.completed);

  const handleToggle = (checked: boolean | "indeterminate") => {
    if (checked === true) {
      create.mutate({
        enrollment_id: enrollmentId,
        lesson_id: Number(lesson.id),
        completed: true,
        completed_at: new Date().toISOString().split("T")[0],
      });
    } else if (progressRecord?.id) {
      destroy.mutate(progressRecord.id);
    }
  };

  return (
    <div className="flex items-center justify-between gap-2 p-2.5 rounded-lg border bg-card/60 hover:bg-card transition-colors min-w-0">
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <Checkbox
          id={`prog-${enrollmentId}-${lesson.id}`}
          checked={isCompleted}
          disabled={isLoading}
          onCheckedChange={handleToggle}
          className="shrink-0"
        />
        <label
          htmlFor={`prog-${enrollmentId}-${lesson.id}`}
          className={`text-xs font-medium cursor-pointer truncate ${isCompleted ? "line-through text-muted-foreground" : "text-foreground"}`}
        >
          <span className="font-mono text-muted-foreground mr-1.5">#{lesson.attributes.order}</span>
          {lesson.attributes.name}
        </label>
      </div>

      <div className="flex items-center gap-2 text-xs text-muted-foreground shrink-0">
        <span className="flex items-center gap-1">
          <Clock className="size-3" />
          {lesson.attributes.duration_minutes} {t("schools.lessons.minutes")}
        </span>
        {lesson.attributes.video_url && (
          <Badge variant="outline" className="size-5 p-0 flex items-center justify-center">
            <Video className="size-3 text-primary" />
          </Badge>
        )}
      </div>
    </div>
  );
}
