import { useQueryClient, type QueryKey } from "@tanstack/react-query";

interface CachedList {
  data?: { id: string }[];
  meta?: { total: number };
}

/** Quita un registro de los listados en caché y devuelve cómo dejarlos igual que antes. */
export function useRemoveFromLists() {
  const queryClient = useQueryClient();

  return async (queryKey: QueryKey, id: string) => {
    await queryClient.cancelQueries({ queryKey });
    const previous = queryClient.getQueriesData<CachedList>({ queryKey });

    queryClient.setQueriesData<CachedList>({ queryKey }, (list) => {
      if (!list?.data?.some((item) => item.id === id)) return list;
      return {
        ...list,
        data: list.data.filter((item) => item.id !== id),
        meta: list.meta && { ...list.meta, total: list.meta.total - 1 },
      };
    });

    return () => previous.forEach(([key, list]) => queryClient.setQueryData(key, list));
  };
}
