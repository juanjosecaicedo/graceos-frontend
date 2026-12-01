"use client";

import { useState } from "react";
import { MessagesSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePermissions } from "@/components/auth/permission-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { useTranslation } from "@/context/i18n-context";
import { useLessonComments } from "../../hooks/useLessonCommentsQueries";
import { CourseLessonResource, LessonCommentFilters } from "../../types";
import { DiscussionFilters } from "./discussion-filters";
import { DiscussionThread } from "./discussion-thread";

interface Props {
  courseId: number;
  lessons: CourseLessonResource[];
}

/** Questions, comments and suggestions of every lesson, to answer and moderate. */
export function CourseDiscussionTab({ courseId, lessons }: Props) {
  const { t } = useTranslation();
  const { hasPermission } = usePermissions();
  const [filters, setFilters] = useState<LessonCommentFilters>({ course_id: courseId, page: 1, per_page: 15 });
  const { data, isLoading } = useLessonComments(filters);
  const items = data?.data ?? [];
  const meta = data?.meta;
  const canModerate = hasPermission(PERMISSIONS.COURSE_COMMENTS.MODERATE);

  return (
    <div className="space-y-4 min-w-0">
      <div>
        <h3 className="text-base font-bold">{t("schools.discussion.title")}</h3>
        <p className="mt-0.5 text-xs text-muted-foreground">{t("schools.discussion.subtitle")}</p>
      </div>
      <DiscussionFilters filters={filters} lessons={lessons} onChange={setFilters} />
      {isLoading && <p className="p-6 text-center text-xs text-muted-foreground">{t("common.loading")}</p>}
      {!isLoading && items.length === 0 && (
        <div className="rounded-2xl border border-dashed p-8 text-center">
          <MessagesSquare className="mx-auto mb-2 size-8 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">{t("schools.discussion.empty")}</p>
        </div>
      )}
      <div className="space-y-3">
        {items.map((c) => <DiscussionThread key={c.id} comment={c} canModerate={canModerate} />)}
      </div>
      {meta && meta.last_page > 1 && (
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <Button variant="outline" size="sm" disabled={meta.current_page <= 1} onClick={() => setFilters({ ...filters, page: meta.current_page - 1 })}>{t("common.previous")}</Button>
          <span>{t("schools.discussion.page", { page: meta.current_page, total: meta.last_page })}</span>
          <Button variant="outline" size="sm" disabled={meta.current_page >= meta.last_page} onClick={() => setFilters({ ...filters, page: meta.current_page + 1 })}>{t("common.next")}</Button>
        </div>
      )}
    </div>
  );
}
