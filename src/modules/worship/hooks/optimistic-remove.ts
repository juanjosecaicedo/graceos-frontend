import type { QueryClient, QueryKey } from "@tanstack/react-query";

export async function optimisticRemoveById<T extends { id: string | number }>(
  qc: QueryClient,
  queryKey: QueryKey,
  id: string | number,
) {
  await qc.cancelQueries({ queryKey });
  const prev = qc.getQueryData<{ data: T[] }>(queryKey);
  if (prev) {
    qc.setQueryData<{ data: T[] }>(queryKey, {
      ...prev,
      data: prev.data.filter((item) => String(item.id) !== String(id)),
    });
  }
  return { prev };
}
