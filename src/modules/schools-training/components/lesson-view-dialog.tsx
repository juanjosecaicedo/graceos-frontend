"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Clock, ExternalLink, BookOpen, Video, Eye, FileText, Download } from "lucide-react";
import { FileExtensionIcon, formatFileSize } from "@/components/file-picker/extension-groups";
import { LessonFileSummary } from "@/modules/schools-training/types";
import { useTranslation } from "@/context/i18n-context";

interface Props {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  lesson: {
    id: string | number;
    name: string;
    content: string | null;
    order: number;
    duration_minutes: number;
    is_published: boolean;
    video_url: string | null;
    video_file?: LessonFileSummary | null;
    resources?: LessonFileSummary[];
    video_views_total?: number;
    video_unique_viewers_count?: number;
  } | null;
}

export function LessonViewDialog({ isOpen, onOpenChange, lesson }: Props) {
  const { t } = useTranslation();
  if (!lesson) return null;
  const videoHref = lesson.video_file?.url || lesson.video_url;
  const resources = lesson.resources ?? [];

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[540px] max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <Badge variant="outline" className="gap-1 bg-primary/10 text-primary border-primary/20">{t("schools.lessons.lesson_number", { number: lesson.order })}</Badge>
            <Badge variant={lesson.is_published ? "default" : "secondary"}>{lesson.is_published ? t("schools.lessons.published") : t("schools.lessons.draft")}</Badge>
            {typeof lesson.video_views_total === "number" && (
              <Badge variant="outline" className="gap-1 text-xs">
                <Eye className="size-3" /> {t("schools.lessons.video_views_badge", { count: lesson.video_views_total, viewers: lesson.video_unique_viewers_count ?? 0 })}
              </Badge>
            )}
          </div>
          <DialogTitle className="text-lg font-bold">{lesson.name}</DialogTitle>
          <DialogDescription className="flex items-center gap-3 text-xs pt-1">
            <span className="flex items-center gap-1"><Clock className="size-3.5 text-muted-foreground" />{lesson.duration_minutes} {t("schools.lessons.minutes")}</span>
            {videoHref && <span className="flex items-center gap-1 text-primary"><Video className="size-3.5" />{t("schools.lessons.with_video")}</span>}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 pt-2">
          {lesson.video_file?.url ? (
            <div className="space-y-2 rounded-lg border bg-muted/30 p-3">
              <div className="flex items-center justify-between text-xs font-medium">
                <span className="flex items-center gap-1.5"><Video className="size-4 text-primary" />{lesson.video_file.name}</span>
                <a href={lesson.video_file.url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline flex items-center gap-1">{t("schools.lessons.watch_video")} <ExternalLink className="size-3" /></a>
              </div>
              <video controls src={lesson.video_file.url} className="w-full rounded-md max-h-56 bg-black" preload="metadata" />
            </div>
          ) : lesson.video_url ? (
            <div className="p-3 bg-muted/40 rounded-lg border flex items-center justify-between">
              <div className="flex items-center gap-2"><Video className="size-4 text-primary" /><span className="text-xs font-medium">{t("schools.lessons.video_resource")}</span></div>
              <Button size="sm" variant="outline" asChild className="gap-1 text-xs h-7">
                <a href={lesson.video_url} target="_blank" rel="noopener noreferrer">{t("schools.lessons.watch_video")}<ExternalLink className="size-3" /></a>
              </Button>
            </div>
          ) : null}

          <div className="space-y-1.5">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5"><BookOpen className="size-3.5" />{t("schools.lessons.content_title")}</h4>
            <div className="p-3 bg-card border rounded-lg text-xs leading-relaxed whitespace-pre-wrap">{lesson.content || t("schools.lessons.empty_content")}</div>
          </div>

          {resources.length > 0 && (
            <div className="space-y-1.5">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5"><FileText className="size-3.5" />{t("schools.lessons.resources_label")} ({resources.length})</h4>
              <div className="space-y-1.5">
                {resources.map((res) => (
                  <a key={res.id} href={res.url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between gap-2 p-2.5 rounded-lg border bg-card hover:bg-muted/40 transition-colors text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <FileExtensionIcon extension={res.file_extension} className="size-4 text-primary shrink-0" />
                      <span className="truncate font-medium">{res.name}</span>
                      <span className="text-muted-foreground shrink-0">({formatFileSize(res.size)})</span>
                    </div>
                    <Download className="size-3.5 text-muted-foreground shrink-0" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
