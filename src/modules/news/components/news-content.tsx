"use client";

import { useRouter } from "next/navigation";
import { useTranslation } from "@/context/i18n-context";
import { useNewsContentState } from "../hooks/useNewsContentState";
import { useNewsSummary } from "../hooks/useNewsComments";
import { useNewsLive } from "../hooks/useNewsLive";
import { NewsCategoryChips } from "./news-category-chips";
import { NewsFeedFilters } from "./news-feed-filters";
import { NewsFeedList } from "./news-feed-list";
import { NewsFocusedBar } from "./news-focused-bar";
import { NewsImageModal } from "./news-image-modal";
import { NewsTopCard } from "./news-top-card";
import { NewsUnansweredCard } from "./news-unanswered-card";

export default function NewsContent() {
  const router = useRouter();
  const { locale } = useTranslation();
  const state = useNewsContentState();
  useNewsLive();
  const { data: summary } = useNewsSummary();
  const hasFilters = Boolean(state.search || state.filterCategory !== "all" || state.filterStatus !== "all");

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-5">
      {state.focused ? (
        <NewsFocusedBar onBack={() => state.setFocused(null)} />
      ) : (
        <>
          <NewsFeedFilters
            search={state.search}
            onSearchChange={state.handleSearchChange}
            filterStatus={state.filterStatus}
            onStatusChange={state.setFilterStatus}
          />
          <NewsCategoryChips value={state.filterCategory} onChange={state.setFilterCategory} summary={summary} />
        </>
      )}

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <NewsFeedList
          key={state.focused?.reply_to?.id ?? state.focused?.news_id ?? "feed"}
          isLoading={state.isLoading}
          newsItems={state.newsItems}
          hasFilters={hasFilters}
          onEdit={(id) => router.push(`/${locale}/news/${id}/editar`)}
          mutations={state.mutations}
          onOpenImage={(url, title) => state.setPreviewImage({ url, title })}
          observerRef={state.observerRef}
          isFetchingNextPage={state.isFetchingNextPage}
          hasNextPage={state.hasNextPage}
          focused={state.focused}
        />

        <aside className="flex flex-col gap-4">
          <NewsUnansweredCard
            comments={summary?.unanswered_comments}
            onSelect={(c) =>
              state.setFocused({ news_id: String(c.news_id), reply_to: { id: c.id, name: c.author_name } })
            }
          />
          <NewsTopCard items={summary?.top} onSelect={(id) => state.setFocused({ news_id: String(id) })} />
        </aside>
      </div>

      <NewsImageModal previewImage={state.previewImage} onClose={() => state.setPreviewImage(null)} />
    </div>
  );
}
