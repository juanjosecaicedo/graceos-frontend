"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Clock, ExternalLink, BookOpen, Video } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";

interface LessonViewDialogProps {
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
  } | null;
}

export function LessonViewDialog({
  isOpen,
  onOpenChange,
  lesson,
}: LessonViewDialogProps) {
  const { t } = useTranslation();
  if (!lesson) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[550px] max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-2 mb-1">
            <Badge
              variant="outline"
              className="gap-1 bg-primary/10 text-primary border-primary/20"
            >
              {t('schools.lessons.lesson_number', { number: lesson.order })}
            </Badge>
            <Badge variant={lesson.is_published ? "default" : "secondary"}>
              {lesson.is_published ? t('schools.lessons.published') : t('schools.lessons.draft')}
            </Badge>
          </div>
          <DialogTitle className="text-xl font-bold">{lesson.name}</DialogTitle>
          <DialogDescription className="flex items-center gap-4 text-xs pt-1">
            <span className="flex items-center gap-1">
              <Clock className="size-3.5 text-muted-foreground" />
              {lesson.duration_minutes} {t('schools.lessons.minutes')}
            </span>
            {lesson.video_url && (
              <span className="flex items-center gap-1 text-primary">
                <Video className="size-3.5" />
                {t('schools.lessons.with_video')}
              </span>
            )}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 pt-2">
          {lesson.video_url && (
            <div className="p-3 bg-muted/40 rounded-lg border flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Video className="size-4 text-primary" />
                <span className="text-sm font-medium">{t('schools.lessons.video_resource')}</span>
              </div>
              <Button
                size="sm"
                variant="outline"
                asChild
                className="gap-1.5 text-xs"
              >
                <a
                  href={lesson.video_url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {t('schools.lessons.watch_video')}
                  <ExternalLink className="size-3" />
                </a>
              </Button>
            </div>
          )}

          <div className="space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <BookOpen className="size-3.5" />
              {t('schools.lessons.content_title')}
            </h4>
            <div className="p-4 bg-card border rounded-lg text-sm text-foreground leading-relaxed whitespace-pre-wrap">
              {lesson.content ||
                t('schools.lessons.empty_content')}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
