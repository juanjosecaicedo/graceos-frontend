import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { newsEngagementApi } from "../api-client/news-engagement";
import { newsKeys } from "../types/news-keys";

export function useNewsComments(news_id: string) {
  return useInfiniteQuery({
    queryKey: newsKeys.comments(news_id),
    queryFn: ({ pageParam }) => newsEngagementApi.comments(news_id, pageParam),
    initialPageParam: 1,
    getNextPageParam: ({ meta }) => (meta.current_page < meta.last_page ? meta.current_page + 1 : undefined),
  });
}

export function useNewsSummary() {
  return useQuery({
    queryKey: newsKeys.summary(),
    queryFn: () => newsEngagementApi.summary(),
    select: (response) => response.data,
  });
}
