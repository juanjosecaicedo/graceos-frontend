"use client";

import { Bookmark, Heart, MessageSquare } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";
import { NewsResource } from "@/modules/news/types";
import { useNewsEngagement } from "../hooks/useNewsEngagement";
import { countLabel, likesLabel } from "../utils/engagement-labels";
import { NewsShareMenu } from "./share/news-share-menu";

interface NewsSocialActionsProps {
  item: NewsResource;
  commentsOpen: boolean;
  onToggleComments: () => void;
}

export function NewsSocialActions({ item, commentsOpen, onToggleComments }: NewsSocialActionsProps) {
  const { t } = useTranslation();
  const { like, save, share } = useNewsEngagement();
  const attrs = item.attributes;

  return (
    <div className="px-4">
      <div className="flex flex-wrap justify-between gap-x-4 gap-y-1 py-2.5 text-sm text-muted-foreground">
        <span>{likesLabel(t, attrs)}</span>
        <span>
          {countLabel(t, "comments", attrs.comments_count)} · {countLabel(t, "shares", attrs.shares_count)}
        </span>
      </div>
      <div className="flex items-center gap-1 border-t py-1.5">
        <Button
          variant="ghost"
          aria-pressed={attrs.is_liked}
          onClick={() => like.mutate({ id: item.id, on: !attrs.is_liked })}
          className={cn("h-10 px-2 sm:px-3", attrs.is_liked && "text-rose-600 hover:text-rose-600 dark:text-rose-400 dark:hover:text-rose-400")}
        >
          <Heart className={cn(attrs.is_liked && "fill-current")} />
          {t("news.social.like")}
        </Button>
        <Button variant="ghost" aria-expanded={commentsOpen} onClick={onToggleComments} className="h-10 px-2 sm:px-3">
          <MessageSquare />
          {t("news.social.comment")}
        </Button>
        <NewsShareMenu item={item} onShared={() => share.mutate({ id: item.id })} />
        <Button
          variant="ghost"
          aria-pressed={attrs.is_saved}
          aria-label={t(attrs.is_saved ? "news.social.saved" : "news.social.save")}
          onClick={() => save.mutate({ id: item.id, on: !attrs.is_saved })}
          className={cn("ml-auto h-10 min-w-10 px-2 sm:px-3", attrs.is_saved && "text-primary hover:text-primary")}
        >
          <Bookmark className={cn(attrs.is_saved && "fill-current")} />
          <span className="hidden sm:inline">{t(attrs.is_saved ? "news.social.saved" : "news.social.save")}</span>
        </Button>
      </div>
    </div>
  );
}
