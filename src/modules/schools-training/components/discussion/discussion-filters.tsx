"use client";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useTranslation } from "@/context/i18n-context";
import { CourseLessonResource, LessonCommentFilters } from "../../types";

interface Props {
  filters: LessonCommentFilters;
  lessons: CourseLessonResource[];
  onChange: (filters: LessonCommentFilters) => void;
}

const ALL = "all";

/** Lesson, kind of post and status ("unanswered" shows questions nobody answered yet). */
export function DiscussionFilters({ filters, lessons, onChange }: Props) {
  const { t } = useTranslation();
  const set = (key: keyof LessonCommentFilters, value: string) =>
    onChange({ ...filters, page: 1, [key]: value === ALL ? undefined : value });

  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
      <Select value={filters.course_lesson_id ? String(filters.course_lesson_id) : ALL} onValueChange={(v) => set("course_lesson_id", v)}>
        <SelectTrigger aria-label={t("schools.discussion.filters.lesson")}><SelectValue /></SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>{t("schools.discussion.filters.all_lessons")}</SelectItem>
          {lessons.map((l) => <SelectItem key={l.id} value={String(l.id)}>{l.attributes.order}. {l.attributes.name}</SelectItem>)}
        </SelectContent>
      </Select>
      <Select value={filters.type ?? ALL} onValueChange={(v) => set("type", v)}>
        <SelectTrigger aria-label={t("schools.discussion.filters.type")}><SelectValue /></SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>{t("schools.discussion.filters.all_types")}</SelectItem>
          {(["question", "comment", "suggestion"] as const).map((v) => <SelectItem key={v} value={v}>{t(`schools.discussion.types.${v}`)}</SelectItem>)}
        </SelectContent>
      </Select>
      <Select value={filters.status ?? ALL} onValueChange={(v) => set("status", v)}>
        <SelectTrigger aria-label={t("schools.discussion.filters.status")}><SelectValue /></SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>{t("schools.discussion.filters.all_status")}</SelectItem>
          {(["unanswered", "resolved", "hidden"] as const).map((v) => <SelectItem key={v} value={v}>{t(`schools.discussion.status.${v}`)}</SelectItem>)}
        </SelectContent>
      </Select>
    </div>
  );
}
