import { useQueries, useQuery } from "@tanstack/react-query";
import { ChurchApi } from "@/modules/churches/api-client/church";
import { churchKeys } from "@/modules/churches/types/church-keys";
import { filesApi } from "../api/files";
import { storageKeys } from "../types/storage-keys";
import type { FileItem } from "../types/items";

/**
 * Names of the churches that can see a file: its owner plus the ones it was shared with.
 * Each shared church is fetched by id (cached), so no list page size can leave names out.
 */
export function useFileAccess(file: FileItem) {
  const { data: shared = [], isLoading } = useQuery({
    queryKey: storageKeys.visibility(file.id),
    queryFn: () => filesApi.getVisibility(Number(file.id)),
  });

  const others = Array.from(new Set(shared)).filter((id) => id !== file.owner_church_id);
  const churches = useQueries({
    queries: others.map((id) => ({ queryKey: churchKeys.detail(id), queryFn: () => ChurchApi.get(id) })),
  });

  const names = [file.owner_church_name, ...churches.map((q) => q.data?.data.attributes.name)];

  return {
    names: names.filter((n): n is string => Boolean(n)),
    isLoading: isLoading || churches.some((q) => q.isLoading),
  };
}
