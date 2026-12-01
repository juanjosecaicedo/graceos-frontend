"use client";

import { RefObject } from "react";
import { Spinner } from "@/components/ui/spinner";
import { useTranslation } from "@/context/i18n-context";
import { NewsResource } from "@/modules/news/types";
import { useNewsMutations } from "@/modules/news/hooks/useNewsMutations";
import { NewsCardSkeleton } from "./news-card-skeleton";
import { NewsEmptyState } from "./news-empty-state";
import { NewsSocialPost } from "./news-social-post";

interface NewsFeedListProps {
  isLoading: boolean;
  newsItems: NewsResource[];
  hasFilters: boolean;
  onEdit: (id: string) => void;
  mutations: ReturnType<typeof useNewsMutations>;
  onOpenImage: (url: string, title: string) => void;
  observerRef: RefObject<HTMLDivElement | null>;
  isFetchingNextPage: boolean;
  hasNextPage: boolean | undefined;
}

export function NewsFeedList({
  isLoading,
  newsItems,
  hasFilters,
  onEdit,
  mutations,
  onOpenImage,
  observerRef,
  isFetchingNextPage,
  hasNextPage,
}: NewsFeedListProps) {
  const { t } = useTranslation();

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <NewsCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (newsItems.length === 0) {
    return <NewsEmptyState hasFilters={hasFilters} />;
  }

  return (
    <div className="flex flex-col gap-5">
      {newsItems.map((item) => (
        <NewsSocialPost
          key={item.id}
          item={item}
          onEdit={() => onEdit(item.id)}
          onDelete={() => mutations.destroy.mutate(item.id)}
          onPublish={() => mutations.publish.mutate(item.id)}
          onUnpublish={() => mutations.unpublish.mutate(item.id)}
          onArchive={() => mutations.archive.mutate(item.id)}
          isActing={mutations.isLoading}
          onOpenImage={onOpenImage}
        />
      ))}

      <div ref={observerRef} className="py-4 flex justify-center items-center min-h-[40px]">
        {isFetchingNextPage ? (
          <div className="flex items-center gap-2 text-xs text-muted-foreground font-mono">
            <Spinner className="size-4" />
            <span>{t("news.loading_more")}</span>
          </div>
        ) : !hasNextPage && newsItems.length > 0 ? (
          <p className="text-xs font-mono text-muted-foreground text-center">
            ✓ {t("news.end_of_news")}
          </p>
        ) : null}
      </div>
    </div>
  );
}

