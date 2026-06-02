import { useQuery, UseQueryOptions } from "@tanstack/react-query";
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
