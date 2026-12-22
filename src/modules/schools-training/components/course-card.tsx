"use client";

import { CourseMetricSummary, CourseResource } from "@/modules/schools-training/types";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import UserAvatar from "@/components/user-avatar";
import { useTranslation } from "@/context/i18n-context";
import { Clock, Edit, Globe, Lock, MoreVertical, PlayCircle, Trash2 } from "lucide-react";
import { CourseCardBanner, formatCourseDuration, formatRelativeUpdated } from "./course-card-banner";

interface CourseCardProps {
  course: CourseResource;
  metrics?: CourseMetricSummary;
  onEdit?: (course: CourseResource) => void;
  onDelete?: (id: string | number) => void;
  onSelect: (course: CourseResource) => void;
}

const DEFAULT_METRICS: CourseMetricSummary = {
  lessonsCount: 0, publishedLessonsCount: 0, durationMinutes: 0, studentsCount: 0, avgCompletion: 0,
};

export function CourseCard({ course, metrics = DEFAULT_METRICS, onEdit, onDelete, onSelect }: CourseCardProps) {
  const { t } = useTranslation();
  const { name, description, level, status, is_public_to_members, is_under_construction, thumbnail_file, tutors = [], updated_at } = course.attributes;
  const primaryTutor = tutors[0];
  const tutorNames = tutors.map((tu) => tu.full_name).join(", ");
  const completionWidth = Math.min(100, Math.max(0, metrics.avgCompletion));

  return (
    <Card className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-border/70 bg-card p-0 gap-0 shadow-xs hover:border-emerald-600/40 hover:shadow-md transition-all">
      <CourseCardBanner level={level} status={status} isPublic={is_public_to_members} isUnderConstruction={is_under_construction} thumbnailUrl={thumbnail_file?.url} onClick={() => onSelect(course)} />
      <div className="p-4 flex-1 flex flex-col justify-between gap-3.5">
        <div className="space-y-2">
          <h3 onClick={() => onSelect(course)} className="text-base font-bold text-foreground group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors line-clamp-1 cursor-pointer">
            {name}
          </h3>
          <p className={`text-xs line-clamp-2 min-h-[2rem] leading-relaxed ${description ? "text-muted-foreground" : "text-muted-foreground/80 italic"}`}>
            {description || t("schools.card.no_description_hint")}
          </p>
          <div className="flex items-center gap-3 flex-wrap text-xs text-muted-foreground pt-0.5">
            <span className="inline-flex items-center gap-1"><PlayCircle className="size-3.5 shrink-0" />{t("schools.card.lessons_count", { count: metrics.lessonsCount })}</span>
            <span className="inline-flex items-center gap-1"><Clock className="size-3.5 shrink-0" />{formatCourseDuration(metrics.durationMinutes, t)}</span>
            <span className="inline-flex items-center gap-1">
              {is_public_to_members ? <Globe className="size-3.5 shrink-0" /> : <Lock className="size-3.5 shrink-0" />}
              {t(is_public_to_members ? "schools.card.public_to_members" : "schools.card.private_to_members")}
            </span>
          </div>
        </div>

        <div className="pt-3 border-t border-border/60 space-y-3">
          <div className="flex items-center gap-2.5 min-w-0">
            {primaryTutor ? (
              <UserAvatar name={primaryTutor.full_name} color={primaryTutor.color || undefined} avatar={primaryTutor.avatar_url ?? undefined} className="size-7 shrink-0" initialsClassName="text-[11px]" />
            ) : (
              <div className="size-7 rounded-full border border-dashed border-muted-foreground/50 flex items-center justify-center text-xs text-muted-foreground shrink-0">?</div>
            )}
            <div className="min-w-0 flex-1">
              <p className="text-[11px] text-muted-foreground leading-none">{t("schools.card.instructor_label")}</p>
              <p className={`text-xs font-semibold truncate mt-0.5 ${primaryTutor ? "text-foreground" : "text-amber-600 dark:text-amber-400"}`}>
                {primaryTutor ? tutorNames : t("schools.card.unassigned_instructor")}
              </p>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span><strong className="font-bold text-foreground tabular-nums">{metrics.studentsCount}</strong> <span className="text-muted-foreground">{t("schools.card.students_label")}</span></span>
              <span className="text-muted-foreground tabular-nums">{t("schools.card.completed_percent", { percent: metrics.avgCompletion })}</span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
              <div className="h-full rounded-full bg-emerald-600 dark:bg-emerald-500 transition-all duration-500" style={{ width: `${completionWidth}%` }} />
            </div>
          </div>
        </div>
      </div>

      <div className="px-4 py-2.5 border-t border-border/60 bg-muted/15 flex items-center justify-between gap-2">
        <span className="text-[11px] text-muted-foreground truncate">{formatRelativeUpdated(updated_at, t)}</span>
        <div className="flex items-center gap-1 shrink-0">
          <Button variant="outline" size="sm" onClick={() => onSelect(course)} className="h-7 px-3 text-xs font-medium rounded-lg bg-card">
            {t("schools.card.program")}
          </Button>
          {(onEdit || onDelete) && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="size-7 text-muted-foreground"><MoreVertical className="size-4" /></Button></DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {onEdit && <DropdownMenuItem onClick={() => onEdit(course)}><Edit className="size-4 mr-2" />{t("common.edit")}</DropdownMenuItem>}
                {onDelete && <DropdownMenuItem className="text-destructive" onClick={() => onDelete(course.id)}><Trash2 className="size-4 mr-2" />{t("common.delete")}</DropdownMenuItem>}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>
    </Card>
  );
}
