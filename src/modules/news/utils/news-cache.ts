import type { InfiniteData, QueryClient } from "@tanstack/react-query";
import { NewsAttributes, NewsCollection, NewsResource } from "../types";
import { newsKeys } from "../types/news-keys";

/** Applies a change to one entry in every cached feed and in its own detail. */
export function patchCachedNews(
  queryClient: QueryClient,
  id: string,
  patch: (attributes: NewsAttributes) => Partial<NewsAttributes>,
) {
  const apply = (item: NewsResource): NewsResource =>
    String(item.id) === id
      ? { ...item, attributes: { ...item.attributes, ...patch(item.attributes) } }
      : item;

  queryClient.setQueriesData<InfiniteData<NewsCollection>>({ queryKey: newsKeys.infinite() }, (old) =>
    old && { ...old, pages: old.pages.map((page) => ({ ...page, data: page.data.map(apply) })) },
  );
  queryClient.setQueryData<{ data: NewsResource }>(newsKeys.detail(id), (old) => old && { ...old, data: apply(old.data) });
}
