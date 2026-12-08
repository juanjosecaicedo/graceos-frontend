import { useQuery } from "@tanstack/react-query";
import { useChurchesFromField } from "@/modules/churches/hooks/useChurchesQueries";
import { filesApi } from "../api/files";
import { storageKeys } from "../types/storage-keys";
import type { FileItem } from "../types/items";

/** Names of the churches that can see a file: its owner plus the ones it was shared with. */
export function useFileAccess(file: FileItem) {
  const { data: churches } = useChurchesFromField();
  const { data: shared = [], isLoading } = useQuery({
    queryKey: storageKeys.visibility(file.id),
    queryFn: () => filesApi.getVisibility(Number(file.id)),
  });

  const nameOf = (id: number) => churches?.data.find((c) => Number(c.id) === id)?.attributes.name;
  const ids = Array.from(new Set([file.owner_church_id, ...shared]));
  const names = ids.map((id) => (id === file.owner_church_id ? file.owner_church_name ?? nameOf(id) : nameOf(id)));

  return { names: names.filter((n): n is string => Boolean(n)), isLoading };
}
