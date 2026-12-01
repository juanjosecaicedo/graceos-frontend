"use client";

import { useTranslation } from "@/context/i18n-context";
import { LessonComment } from "../../types";
import { DiscussionComment } from "./discussion-comment";
import { DiscussionReplyForm } from "./discussion-reply-form";

interface Props {
  comment: LessonComment;
  canModerate: boolean;
}

/** A top-level post, its replies one level below, and the staff reply box. */
export function DiscussionThread({ comment, canModerate }: Props) {
  const { t } = useTranslation();
  const replies = comment.replies ?? [];

  return (
    <div className="space-y-3 rounded-xl border border-border/70 bg-card p-4">
      {comment.lesson_name && (
        <p className="text-xs font-medium text-muted-foreground">{t("schools.discussion.in_lesson", { name: comment.lesson_name })}</p>
      )}
      <DiscussionComment comment={comment} canModerate={canModerate} />
      {replies.length > 0 && (
        <div className="ml-4 space-y-3 border-l-2 pl-4">
          {replies.map((r) => (
            <DiscussionComment key={r.id} comment={r} isAccepted={comment.accepted_reply_id === r.id} canModerate={canModerate} />
          ))}
        </div>
      )}
      {canModerate && (
        <div className="ml-4 pl-4">
          <DiscussionReplyForm lessonId={comment.course_lesson_id} parentId={comment.id} />
        </div>
      )}
    </div>
  );
}
