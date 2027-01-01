import { useQueryClient } from "@tanstack/react-query";
import { collectionKeys } from "../types/event-collection-keys";

/** Después de mover dinero o unidades cambia todo lo del recaudo, también en la lista. */
export function useRefreshCollection() {
  const queryClient = useQueryClient();

  return (id: string) =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: collectionKeys.detail(id) }),
      queryClient.invalidateQueries({ queryKey: collectionKeys.lists() }),
    ]);
}
