"use client";

import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/context/i18n-context";
import { NewsSummary } from "../types";
import { countLabel } from "../utils/engagement-labels";

interface NewsTopCardProps {
  items?: NewsSummary["top"];
  onSelect: (id: number) => void;
}

export function NewsTopCard({ items, onSelect }: NewsTopCardProps) {
  const { t } = useTranslation();

  return (
    <Card className="gap-2 p-4">
      <h2 className="font-semibold">{t("news.top.title")}</h2>
      {!items && <Skeleton className="h-16 w-full" />}
      {items?.length === 0 && <p className="text-sm text-muted-foreground">{t("news.top.empty")}</p>}
      {items?.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={() => onSelect(item.id)}
          className="-mx-2 min-w-0 rounded-md p-2 text-left text-sm outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="line-clamp-2 font-medium">{item.title}</span>
          <span className="block text-xs text-muted-foreground">
            {countLabel(t, "likes", item.likes_count)} · {countLabel(t, "comments", item.comments_count)}
          </span>
        </button>
      ))}
    </Card>
  );
}
