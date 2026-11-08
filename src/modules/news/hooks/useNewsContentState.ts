"use client";

import { useRef, useState, useEffect, useMemo } from "react";
import { useInfiniteNews } from "@/modules/news/hooks/useNewsQueries";
import { useNewsMutations } from "@/modules/news/hooks/useNewsMutations";
import { NewsResource } from "@/modules/news/types";

export function useNewsContentState() {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [previewImage, setPreviewImage] = useState<{ url: string; title: string } | null>(null);
  const searchTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const observerRef = useRef<HTMLDivElement | null>(null);

  const filters = useMemo(
    () => ({
      perPage: 6,
      ...(debouncedSearch && { search: debouncedSearch }),
      ...(filterCategory !== "all" && { category: filterCategory }),
      ...(filterStatus !== "all" && { status: filterStatus }),
    }),
    [debouncedSearch, filterCategory, filterStatus],
  );

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading } = useInfiniteNews(filters);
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

  const newsItems: NewsResource[] = useMemo(() => {
    return data?.pages.flatMap((page) => page.data) ?? [];
  }, [data]);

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
    isLoading,
    isFetchingNextPage,
    hasNextPage,
    observerRef,
    mutations,
  };
}

