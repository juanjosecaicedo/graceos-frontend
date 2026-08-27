import { useQuery, useInfiniteQuery, UseQueryOptions, UseInfiniteQueryOptions, InfiniteData } from "@tanstack/react-query";
import { ApiError } from "@/types/Api";
import { NewsCollection, NewsFilters, NewsResource } from "@/modules/news/types";
import { newsApi } from "@/modules/news/api-client/news";

export const useNews = (
  filters: NewsFilters,
  options?: Omit<UseQueryOptions<NewsCollection, ApiError>, "queryKey">
) => {
  return useQuery({
    queryKey: ["news", "index", filters],
    queryFn: () => newsApi.index(filters),
    ...options,
  });
};

export const useInfiniteNews = (
  filters: Omit<NewsFilters, "page">,
  options?: Omit<UseInfiniteQueryOptions<NewsCollection, ApiError, InfiniteData<NewsCollection>>, "queryKey" | "queryFn" | "initialPageParam">
) => {
  return useInfiniteQuery<NewsCollection, ApiError, InfiniteData<NewsCollection>>({
    queryKey: ["news", "infinite", filters],
    queryFn: ({ pageParam = 1 }) => newsApi.index({ ...filters, page: pageParam as number }),
    getNextPageParam: (lastPage) => {
      const currentPage = lastPage.meta?.current_page ?? 1;
      const lastPageNum = lastPage.meta?.last_page ?? 1;
      return currentPage < lastPageNum ? currentPage + 1 : undefined;
    },
    initialPageParam: 1,
    ...options,
  });
};

export const useNewsItem = (
  id: string | number,
  options?: Omit<UseQueryOptions<{ data: NewsResource }, ApiError>, "queryKey">
) => {
  return useQuery({
    queryKey: ["news", id],
    queryFn: () => newsApi.get(id),
    enabled: !!id,
    ...options,
  });
};
