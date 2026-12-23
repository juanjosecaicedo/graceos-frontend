"use client";

import { useRef, useState, useEffect, useMemo } from "react";
import { useInfiniteNews, useNewsItem } from "@/modules/news/hooks/useNewsQueries";
import { useNewsMutations } from "@/modules/news/hooks/useNewsMutations";
import { NewsReplyTarget, NewsResource } from "@/modules/news/types";

export function useNewsContentState() {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [previewImage, setPreviewImage] = useState<{ url: string; title: string } | null>(null);
  const [focused, setFocused] = useState<{ news_id: string; reply_to?: NewsReplyTarget } | null>(null);
  const searchTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const observerRef = useRef<HTMLDivElement | null>(null);

  const filters = useMemo(
    () => ({
      per_page: 10,
      ...(debouncedSearch && { search: debouncedSearch }),
      ...(filterCategory === "saved" && { saved: 1 }),
      ...(filterCategory !== "all" && filterCategory !== "saved" && { category: filterCategory }),
      ...(filterStatus !== "all" && { status: filterStatus }),
    }),
    [debouncedSearch, filterCategory, filterStatus],
  );

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading } = useInfiniteNews(filters);
  const focusedNews = useNewsItem(focused?.news_id ?? "");
  const mutations = useNewsMutations();

  useEffect(() => {
    if (!observerRef.current || !hasNextPage || isFetchingNextPage) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { threshold: 0.2 },
    );

    observer.observe(observerRef.current);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const handleSearchChange = (value: string) => {
    setSearch(value);
    clearTimeout(searchTimerRef.current);
    searchTimerRef.current = setTimeout(() => {
      setDebouncedSearch(value);
    }, 350);
  };

  // Un comentario pendiente puede ser de una noticia que el muro aún no cargó:
  // al responderlo se muestra solo esa noticia.
  const newsItems: NewsResource[] = useMemo(() => {
    if (focused) return focusedNews.data ? [focusedNews.data.data] : [];
    return data?.pages.flatMap((page) => page.data) ?? [];
  }, [data, focused, focusedNews.data]);

  return {
    search,
    filterCategory,
    setFilterCategory,
    filterStatus,
    setFilterStatus,
    previewImage,
    setPreviewImage,
    handleSearchChange,
    newsItems,
    focused,
    setFocused,
    isLoading: focused ? focusedNews.isLoading : isLoading,
    isFetchingNextPage,
    hasNextPage: focused ? false : hasNextPage,
    observerRef,
    mutations,
  };
}

