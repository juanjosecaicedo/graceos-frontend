"use client";

import { useState } from "react";
import { AlertConfirm } from "@/components/alert-confirm";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTranslation } from "@/context/i18n-context";
import { useDailyVerseCommentMutations } from "../../hooks/useDailyVerseCommentMutations";
import { useDailyVerseComments } from "../../hooks/useDailyVerseComments";
import { CommentFilterTabs, type CommentFilter } from "./CommentFilterTabs";
import { CommentModerationRow } from "./CommentModerationRow";

interface Props {
  dailyVerseId: string;
  canModerate: boolean;
}

export function VerseCommentsCard({ dailyVerseId, canModerate }: Props) {
  const { t } = useTranslation();
  const [filter, setFilter] = useState<CommentFilter>("all");
  const [page, setPage] = useState(1);
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);
  const hidden = filter === "all" ? undefined : filter === "hidden";
  const { data, isLoading } = useDailyVerseComments(dailyVerseId, { page, per_page: 20, hidden });
  const { setHidden, remove } = useDailyVerseCommentMutations(dailyVerseId);
  const comments = data?.data ?? [];
  const lastPage = data?.meta?.last_page ?? 1;

  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <CardTitle className="text-base">{t("daily_verse.engagement.comments_title")}</CardTitle>
        <CommentFilterTabs
          value={filter}
          onChange={(next) => {
            setFilter(next);
            setPage(1);
          }}
        />
      </CardHeader>
      <CardContent>
        {isLoading && <p className="text-sm text-muted-foreground">{t("common.loading")}</p>}
        {!isLoading && comments.length === 0 && (
          <p className="py-6 text-center text-sm text-muted-foreground">
            {t("daily_verse.engagement.comments_empty")}
          </p>
        )}
        <ul className="divide-y">
          {comments.map((comment) => (
            <CommentModerationRow
              key={comment.id}
              comment={comment}
              canModerate={canModerate}
              busy={setHidden.isPending || remove.isPending}
              onToggleHidden={(next) => setHidden.mutate({ commentId: comment.id, hidden: next })}
              onDelete={() => setPendingDelete(comment.id)}
            />
          ))}
        </ul>
        {lastPage > 1 && (
          <div className="flex items-center justify-end gap-2 pt-3">
            <Button type="button" variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>
              {t("common.previous")}
            </Button>
            <span className="text-xs tabular-nums text-muted-foreground">{page}/{lastPage}</span>
            <Button type="button" variant="outline" size="sm" disabled={page >= lastPage} onClick={() => setPage(page + 1)}>
              {t("common.next")}
            </Button>
          </div>
        )}
      </CardContent>
      <AlertConfirm
        open={pendingDelete !== null}
        title={t("daily_verse.engagement.delete_title")}
        message={t("daily_verse.engagement.delete_message")}
        confirmText={t("daily_verse.engagement.delete")}
        cancelText={t("common.cancel")}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) remove.mutate(pendingDelete);
          setPendingDelete(null);
        }}
      />
    </Card>
  );
}
