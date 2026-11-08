"use client";

import { CourseLessonResource } from "@/modules/schools-training/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Clock, Eye, Edit, Trash2, Plus, Video, BookOpen } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";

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
  lessons, canCreate, canEdit, canDelete, onOpenCreate, onViewLesson, onEditLesson, onDeleteLesson,
}: CourseLessonsTabProps) {
  const { t } = useTranslation();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold">{t("schools.lessons.title")}</h3>
        {canCreate && (
          <Button size="sm" onClick={onOpenCreate} className="gap-1.5 text-xs h-8">
            <Plus className="size-3.5" />
            {t("schools.detail.add_lesson")}
          </Button>
        )}
      </div>

      {lessons.length === 0 ? (
        <div className="p-8 text-center border rounded-xl bg-card">
          <BookOpen className="size-8 mx-auto text-muted-foreground mb-2" />
          <p className="text-xs text-muted-foreground">{t("schools.lessons.empty")}</p>
        </div>
      ) : (
        <div className="space-y-2">
          {lessons.map((l) => (
            <div key={l.id} className="flex items-center justify-between p-3 rounded-xl border bg-card hover:bg-muted/20 transition-colors">
              <div className="flex items-center gap-3">
                <Badge variant="outline" className="font-mono text-xs size-7 p-0 flex items-center justify-center shrink-0">
                  #{l.attributes.order}
                </Badge>
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-foreground">{l.attributes.name}</p>
                    <Badge variant={l.attributes.is_published ? "default" : "secondary"} className="text-[10px] h-4">
                      {l.attributes.is_published ? t("schools.lessons.published") : t("schools.lessons.draft")}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><Clock className="size-3" />{l.attributes.duration_minutes} min</span>
                    {l.attributes.video_url && <span className="flex items-center gap-1 text-primary"><Video className="size-3" />{t("schools.lessons.video")}</span>}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <Button variant="ghost" size="icon" onClick={() => onViewLesson(l)} className="size-7 text-muted-foreground"><Eye className="size-3.5" /></Button>
                {canEdit && <Button variant="ghost" size="icon" onClick={() => onEditLesson(l)} className="size-7 text-muted-foreground"><Edit className="size-3.5" /></Button>}
                {canDelete && <Button variant="ghost" size="icon" onClick={() => onDeleteLesson(l.id)} className="size-7 text-destructive hover:bg-destructive/10"><Trash2 className="size-3.5" /></Button>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
