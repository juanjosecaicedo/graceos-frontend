import { useQuery } from "@tanstack/react-query";
import { foldersApi } from "../api/folders";
import { storageKeys } from "../types/storage-keys";

export interface PathSegment {
  id: string;
  name: string;
  parent_id: number | null;
}

/** Ancestors of the open folder, root first, from a single API call. */
export function useFolderPath(folderId: string | null) {
  const query = useQuery({
    queryKey: storageKeys.path(folderId),
    queryFn: () => foldersApi.getFolderPath(folderId!),
    enabled: Boolean(folderId),
  });

  const segments: PathSegment[] = folderId
    ? (query.data?.data ?? []).map((f) => ({ id: f.id, name: f.attributes.name, parent_id: f.attributes.parent_id }))
    : [];

  return { segments, current: segments.at(-1) ?? null, isLoading: query.isLoading };
}
