"use client";

import { CourseLessonResource } from "@/modules/schools-training/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Clock, Eye, Edit, Trash2, Plus, Video, BookOpen, Paperclip, PlayCircle } from "lucide-react";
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
    <div className="space-y-4 min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold">{t("schools.lessons.title")}</h3>
        {canCreate && (
          <Button size="sm" onClick={onOpenCreate} className="gap-1.5 text-xs h-8 shrink-0">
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
          {lessons.map((l) => {
            const hasVideo = Boolean(l.attributes.video_url || l.attributes.video_file_id);
            const resourcesCount = l.attributes.resources?.length ?? 0;
            const viewsTotal = l.attributes.video_views_total ?? 0;
            const uniqueViewers = l.attributes.video_unique_viewers_count ?? 0;

            return (
              <div key={l.id} className="flex items-start sm:items-center justify-between gap-3 p-3 rounded-xl border bg-card hover:bg-muted/20 transition-colors min-w-0">
                <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
                  <Badge variant="outline" className="font-mono text-xs size-7 p-0 flex items-center justify-center shrink-0">
                    #{l.attributes.order}
                  </Badge>
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-semibold text-foreground break-words">{l.attributes.name}</p>
                      <Badge variant={l.attributes.is_published ? "default" : "secondary"} className="text-[10px] h-4 shrink-0">
                        {l.attributes.is_published ? t("schools.lessons.published") : t("schools.lessons.draft")}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-3 flex-wrap text-xs text-muted-foreground">
                      <span className="flex items-center gap-1"><Clock className="size-3 shrink-0" />{l.attributes.duration_minutes} {t("schools.lessons.minutes")}</span>
                      {hasVideo && (
                        <span className="flex items-center gap-1 text-primary">
                          <Video className="size-3 shrink-0" />
                          {l.attributes.video_file_id ? t("schools.lessons.video_source_storage") : t("schools.lessons.video")}
                        </span>
                      )}
                      {hasVideo && (
                        <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                          <PlayCircle className="size-3 shrink-0" />
                          {t("schools.lessons.video_views_badge", { count: viewsTotal, viewers: uniqueViewers })}
                        </span>
                      )}
                      {resourcesCount > 0 && (
                        <span className="flex items-center gap-1">
                          <Paperclip className="size-3 shrink-0" />
                          {t("schools.lessons.resources_count", { count: resourcesCount })}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <Button variant="ghost" size="icon" onClick={() => onViewLesson(l)} aria-label={t("schools.lessons.view_lesson")} className="size-8 text-muted-foreground"><Eye className="size-3.5" /></Button>
                  {canEdit && <Button variant="ghost" size="icon" onClick={() => onEditLesson(l)} aria-label={t("schools.lessons.edit_lesson")} className="size-8 text-muted-foreground"><Edit className="size-3.5" /></Button>}
                  {canDelete && <Button variant="ghost" size="icon" onClick={() => onDeleteLesson(l.id)} aria-label={t("common.delete")} className="size-8 text-destructive hover:bg-destructive/10"><Trash2 className="size-3.5" /></Button>}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
