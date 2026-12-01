"use client";

import { CourseLessonResource } from "@/modules/schools-training/types";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Eye, GripVertical, MoreVertical, Paperclip, Pencil, Play, Trash2, Video } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";

interface CourseLessonRowProps {
  lesson: CourseLessonResource;
  canEdit: boolean;
  canDelete: boolean;
  onView: (lesson: CourseLessonResource) => void;
  onEdit: (lesson: CourseLessonResource) => void;
  onDelete: (id: number | string) => void;
}

export function CourseLessonRow({ lesson, canEdit, canDelete, onView, onEdit, onDelete }: CourseLessonRowProps) {
  const { t } = useTranslation();
  const { name, order, duration_minutes, is_published, video_url, video_file_id, thumbnail_file, resources = [] } = lesson.attributes;
  const viewsTotal = lesson.attributes.video_views_total ?? 0;
  const uniqueViewers = lesson.attributes.video_unique_viewers_count ?? 0;
  const videoLabel = video_file_id
    ? t("schools.lessons.video_file_label")
    : video_url
      ? t("schools.lessons.video_url_label")
      : t("schools.lessons.no_video");

  return (
    <div className="flex items-center justify-between gap-3 p-2.5 rounded-xl border border-border/60 bg-background/60 hover:bg-muted/25 transition-colors min-w-0">
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <GripVertical className="size-4 text-muted-foreground/50 shrink-0 hidden sm:block" />
        <div
          onClick={() => onView(lesson)}
          className="relative w-24 h-14 rounded-lg bg-zinc-900 flex items-center justify-center shrink-0 overflow-hidden cursor-pointer group/thumb"
        >
          {thumbnail_file?.url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={thumbnail_file.url} alt="" className="absolute inset-0 h-full w-full object-cover transition-transform group-hover/thumb:scale-105" />
          )}
          <div className="relative z-10 size-7 rounded-full bg-white/95 text-zinc-900 flex items-center justify-center shadow-xs group-hover/thumb:scale-105 transition-transform">
            <Play className="size-3.5 fill-current ml-0.5" />
          </div>
          <span className="px-1.5 py-0.5 rounded bg-black/80 text-white text-[10px] font-mono tabular-nums absolute bottom-1 right-1">
            {duration_minutes}:00
          </span>
        </div>

        <div className="space-y-1 min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[11px] font-medium text-muted-foreground">{t("schools.lessons.lesson_n", { number: order })}</span>
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${is_published ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" : "bg-muted text-muted-foreground"}`}>
              {is_published ? t("schools.lessons.published") : t("schools.lessons.draft")}
            </span>
          </div>
          <p onClick={() => onView(lesson)} className="text-sm font-bold text-foreground truncate cursor-pointer hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors">
            {name}
          </p>
          <div className="flex items-center gap-3.5 flex-wrap text-[11px] text-muted-foreground">
            <span className="inline-flex items-center gap-1"><Video className="size-3 shrink-0" />{videoLabel}</span>
            <span className="inline-flex items-center gap-1"><Eye className="size-3 shrink-0" />{t("schools.lessons.views_and_members", { views: viewsTotal, members: uniqueViewers })}</span>
            <span className="inline-flex items-center gap-1">
              <Paperclip className="size-3 shrink-0" />
              {resources.length > 0 ? t("schools.lessons.resources_count", { count: resources.length }) : t("schools.lessons.no_resources")}
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-0.5 shrink-0">
        <Button variant="ghost" size="icon" onClick={() => onView(lesson)} aria-label={t("schools.lessons.view_lesson")} className="size-8 text-muted-foreground"><Eye className="size-4" /></Button>
        {canEdit && <Button variant="ghost" size="icon" onClick={() => onEdit(lesson)} aria-label={t("schools.lessons.edit_lesson")} className="size-8 text-muted-foreground"><Pencil className="size-4" /></Button>}
        {(canEdit || canDelete) && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="size-8 text-muted-foreground"><MoreVertical className="size-4" /></Button></DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onView(lesson)}><Eye className="size-4 mr-2" />{t("schools.lessons.view_lesson")}</DropdownMenuItem>
              {canEdit && <DropdownMenuItem onClick={() => onEdit(lesson)}><Pencil className="size-4 mr-2" />{t("schools.lessons.edit_lesson")}</DropdownMenuItem>}
              {canDelete && <DropdownMenuItem className="text-destructive" onClick={() => onDelete(lesson.id)}><Trash2 className="size-4 mr-2" />{t("common.delete")}</DropdownMenuItem>}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
    </div>
  );
}
