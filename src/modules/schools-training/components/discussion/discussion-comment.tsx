"use client";

import { Badge } from "@/components/ui/badge";
import UserAvatar from "@/components/user-avatar";
import { useTranslation } from "@/context/i18n-context";
import { cn } from "cn";
import { LessonComment } from "../../types";
import { DiscussionModerationMenu } from "./discussion-moderation-menu";

interface Props {
  comment: LessonComment;
  isAccepted?: boolean;
  canModerate: boolean;
}

/** One post with its author, badges and the moderation menu. */
export function DiscussionComment({ comment, isAccepted, canModerate }: Props) {
  const { t, locale } = useTranslation();
  const isRoot = comment.parent_id === null;
  const role = comment.author.role;

  return (
    <div className={cn("flex gap-3", comment.is_hidden && "opacity-60")}>
      <UserAvatar name={comment.author.name} color={comment.author.color ?? undefined} avatar={comment.author.avatar_url ?? undefined} className={isRoot ? "size-9" : "size-7"} />
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-sm font-semibold">{comment.author.name}</span>
          {role !== "member" && <Badge>{t(`schools.discussion.roles.${role}`)}</Badge>}
          {isRoot && comment.type !== "comment" && <Badge variant="outline">{t(`schools.discussion.types.${comment.type}`)}</Badge>}
          {comment.is_pinned && <Badge variant="secondary">{t("schools.discussion.pinned")}</Badge>}
          {isRoot && comment.type === "question" && comment.is_resolved && <Badge>{t("schools.discussion.resolved")}</Badge>}
          {isAccepted && <Badge>{t("schools.discussion.accepted")}</Badge>}
          {comment.is_hidden && <Badge variant="destructive">{t("schools.discussion.hidden")}</Badge>}
          <span className="text-xs text-muted-foreground">
            {new Date(comment.created_at).toLocaleString(locale, { dateStyle: "medium", timeStyle: "short" })}
            {comment.is_edited && ` · ${t("schools.discussion.edited")}`}
          </span>
        </div>
        <p className="whitespace-pre-line text-sm leading-relaxed">{comment.body}</p>
      </div>
      {canModerate && <DiscussionModerationMenu comment={comment} />}
    </div>
  );
}
