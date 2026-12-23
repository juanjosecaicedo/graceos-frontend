"use client";

import { useState } from "react";
import { PermissionGuard } from "@/components/auth/permission-guard";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { NewsReplyTarget, NewsResource } from "@/modules/news/types";
import { useNewsCommentMutations } from "../../hooks/useNewsCommentMutations";
import { useNewsComments } from "../../hooks/useNewsComments";
import { NewsCommentForm } from "./news-comment-form";
import { NewsCommentItem } from "./news-comment-item";

interface NewsCommentsProps {
  item: NewsResource;
  initialReply?: NewsReplyTarget;
}

export function NewsComments({ item, initialReply }: NewsCommentsProps) {
  const { t } = useTranslation();
  const [replyTo, setReplyTo] = useState<NewsReplyTarget | undefined>(initialReply);
  const { data, isLoading, isError, refetch, hasNextPage, fetchNextPage, isFetchingNextPage } = useNewsComments(item.id);
  const mutations = useNewsCommentMutations(item.id);
  const comments = data?.pages.flatMap((page) => page.data) ?? [];
  const isOpen = item.attributes.comments_enabled;

  return (
    <section aria-label={t("news.comments.label")} className="mx-4 flex flex-col gap-4 border-t py-4">
      {isLoading && <Skeleton className="h-14 w-2/3 rounded-xl" />}
      {isError && (
        <p className="text-sm text-muted-foreground">
          {t("news.comments.load_error")}{" "}
          <button type="button" onClick={() => refetch()} className="font-medium text-primary hover:underline">
            {t("news.comments.retry")}
          </button>
        </p>
      )}
      {!isLoading && !isError && comments.length === 0 && (
        <p className="text-sm text-muted-foreground">{t("news.comments.empty")}</p>
      )}
      {comments.map((comment) => (
        <NewsCommentItem key={comment.id} comment={comment} mutations={mutations} canReply={isOpen} onReply={setReplyTo} />
      ))}
      {hasNextPage && (
        <Button variant="ghost" className="self-start" disabled={isFetchingNextPage} onClick={() => fetchNextPage()}>
          {t("news.comments.load_more")}
        </Button>
      )}
      {isOpen ? (
        <PermissionGuard permissions={[PERMISSIONS.NEWS.EDIT]}>
          <NewsCommentForm
            key={replyTo?.id ?? "new"}
            post={mutations.post}
            replyTo={replyTo}
            onCancelReply={() => setReplyTo(undefined)}
          />
        </PermissionGuard>
      ) : (
        <p className="text-sm text-muted-foreground">{t("news.comments.closed")}</p>
      )}
    </section>
  );
}
