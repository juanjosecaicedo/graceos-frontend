"use client";

import { cn } from "cn";
import UserAvatar from "@/components/user-avatar";
import { useTranslation } from "@/context/i18n-context";
import { NewsComment, NewsReplyTarget } from "@/modules/news/types";
import type { NewsCommentMutations } from "../../hooks/useNewsCommentMutations";
import { NewsCommentActions } from "./news-comment-actions";

interface NewsCommentItemProps {
  comment: NewsComment;
  mutations: NewsCommentMutations;
  canReply: boolean;
  onReply: (target: NewsReplyTarget) => void;
}

export function NewsCommentItem({ comment, mutations, canReply, onReply }: NewsCommentItemProps) {
  const { t } = useTranslation();
  const { author } = comment;

  return (
    <div className="flex min-w-0 gap-2.5">
      <UserAvatar name={author.name} avatar={author.avatar_url} color={author.color} className="size-9 shrink-0" />
      <div className="min-w-0 flex-1">
        <div className="inline-block max-w-full rounded-xl bg-muted px-3.5 py-2">
          <p className="text-sm font-semibold">
            {author.name}
            {author.is_staff && <span className="text-primary"> · {t("news.comments.team")}</span>}
          </p>
          <p className={cn("text-[15px] break-words whitespace-pre-line", comment.is_hidden && "text-muted-foreground")}>
            {comment.body}
          </p>
        </div>
        {comment.is_hidden && (
          <p className="px-3.5 pt-1 text-xs text-amber-700 dark:text-amber-400">{t("news.comments.hidden_note")}</p>
        )}
        <NewsCommentActions comment={comment} mutations={mutations} canReply={canReply} onReply={onReply} />
        {comment.replies.length > 0 && (
          <div className="flex flex-col gap-3 pt-3">
            {comment.replies.map((reply) => (
              <NewsCommentItem key={reply.id} comment={reply} mutations={mutations} canReply={canReply} onReply={onReply} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
