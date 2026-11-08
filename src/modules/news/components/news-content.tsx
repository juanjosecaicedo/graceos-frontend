"use client";

import { useRouter } from "next/navigation";
import { useTranslation } from "@/context/i18n-context";
import { useNewsContentState } from "../hooks/useNewsContentState";
import { NewsCategorySidebar } from "./news-category-sidebar";
import { NewsComposerCard } from "./news-composer-card";
import { NewsFeedFilters } from "./news-feed-filters";
import { NewsFeedList } from "./news-feed-list";
import { NewsTrendingSidebar } from "./news-trending-sidebar";
import { NewsImageModal } from "./news-image-modal";

export default function NewsContent() {
  const router = useRouter();
  const { locale } = useTranslation();
  const state = useNewsContentState();

  const hasFilters = Boolean(
    state.search || state.filterCategory !== "all" || state.filterStatus !== "all",
  );

  return (
    <div className="max-w-7xl mx-auto flex flex-col gap-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* COLUMNA IZQUIERDA: Filtros de Categoría */}
        <div className="lg:col-span-3 flex flex-col gap-4">
          <NewsCategorySidebar
            filterCategory={state.filterCategory}
            onSelectCategory={state.setFilterCategory}
          />
        </div>

        {/* COLUMNA CENTRAL: Muro de Noticias con Scroll Infinito */}
        <div className="lg:col-span-6 flex flex-col gap-5">
          <NewsComposerCard />
          <NewsFeedFilters
            search={state.search}
            onSearchChange={state.handleSearchChange}
            filterStatus={state.filterStatus}
            onStatusChange={state.setFilterStatus}
          />
          <NewsFeedList
            isLoading={state.isLoading}
            newsItems={state.newsItems}
            hasFilters={hasFilters}
            onEdit={(id) => router.push(`/${locale}/news/${id}/editar`)}
            mutations={state.mutations}
            onOpenImage={(url, title) => state.setPreviewImage({ url, title })}
            observerRef={state.observerRef}
            isFetchingNextPage={state.isFetchingNextPage}
            hasNextPage={state.hasNextPage}
          />
        </div>

        {/* COLUMNA DERECHA: Recomendaciones y Tendencias */}
        <div className="lg:col-span-3 hidden lg:flex flex-col gap-4">
          <NewsTrendingSidebar newsItems={state.newsItems} />
        </div>
      </div>

      <NewsImageModal
        previewImage={state.previewImage}
        onClose={() => state.setPreviewImage(null)}
      />
    </div>
  );
}
