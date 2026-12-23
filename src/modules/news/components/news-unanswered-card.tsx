"use client";

import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/context/i18n-context";
import { NewsUnansweredComment } from "../types";

interface NewsUnansweredCardProps {
  comments?: NewsUnansweredComment[];
  onSelect: (comment: NewsUnansweredComment) => void;
}

/** Comments of members still waiting for an answer from the team. */
export function NewsUnansweredCard({ comments, onSelect }: NewsUnansweredCardProps) {
  const { t } = useTranslation();

  return (
    <Card className="gap-2 p-4">
      <h2 className="font-semibold">{t("news.unanswered.title")}</h2>
      {!comments && <Skeleton className="h-16 w-full" />}
      {comments?.length === 0 && <p className="text-sm text-muted-foreground">{t("news.unanswered.empty")}</p>}
      {comments?.map((comment) => (
        <button
          key={comment.id}
          type="button"
          onClick={() => onSelect(comment)}
          className="-mx-2 min-w-0 rounded-md p-2 text-left text-sm outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="block font-medium">{comment.author_name}</span>
          <span className="block truncate">{comment.body}</span>
          <span className="block truncate text-xs text-muted-foreground">{comment.news_title}</span>
        </button>
      ))}
    </Card>
  );
}
