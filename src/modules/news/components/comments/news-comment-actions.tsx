"use client";

import { cn } from "cn";
import { usePermissions } from "@/components/auth/permission-guard";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { NewsComment, NewsReplyTarget } from "@/modules/news/types";
import type { NewsCommentMutations } from "../../hooks/useNewsCommentMutations";
import { formatRelativeTime } from "../../utils/news-helpers";

interface NewsCommentActionsProps {
  comment: NewsComment;
  mutations: NewsCommentMutations;
  canReply: boolean;
  onReply: (target: NewsReplyTarget) => void;
}

export function NewsCommentActions({ comment, mutations, canReply, onReply }: NewsCommentActionsProps) {
  const { t, locale } = useTranslation();
  const { hasPermission } = usePermissions();
  const canModerate = hasPermission(PERMISSIONS.NEWS.EDIT);
  const { id, is_liked, is_hidden, is_mine, likes_count } = comment;
  const action = "h-8 px-2 text-xs font-medium text-muted-foreground";

  return (
    <div className="flex flex-wrap items-center pl-1.5 text-xs text-muted-foreground">
      <span className="px-2">{formatRelativeTime(comment.created_at, locale, t)}</span>
      <Button
        variant="ghost"
        aria-pressed={is_liked}
        disabled={mutations.like.isPending}
        onClick={() => mutations.like.mutate({ id, liked: !is_liked })}
        className={cn(action, is_liked && "text-rose-600 dark:text-rose-400")}
      >
        {t("news.social.like")}
        {likes_count > 0 && ` · ${likes_count}`}
      </Button>
      {canModerate && canReply && !is_hidden && (
        <Button variant="ghost" className={action} onClick={() => onReply({ id, name: comment.author.name })}>
          {t("news.comments.reply")}
        </Button>
      )}
      {canModerate && !is_mine && (
        <Button
          variant="ghost"
          className={action}
          disabled={mutations.hide.isPending}
          onClick={() => mutations.hide.mutate({ id, hidden: !is_hidden })}
        >
          {t(is_hidden ? "news.comments.show" : "news.comments.hide")}
        </Button>
      )}
      {canModerate && is_mine && (
        <Button variant="ghost" className={action} disabled={mutations.remove.isPending} onClick={() => mutations.remove.mutate(id)}>
          {t("news.actions.delete")}
        </Button>
      )}
    </div>
  );
}
