import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import { foldersApi } from "@/modules/storage-manager/api/folders";
import type { ApiError } from "@/types/Api";
import type { FolderTreFlat } from "@/modules/storage-manager/types/folders";
import { storageKeys } from "../types/storage-keys";
import { useTranslation } from "@/context/i18n-context";

/** Every folder at any depth, flattened depth-first with its level. */
export const useFolderTree = (
  options?: Omit<UseQueryOptions<{ data: FolderTreFlat[] }, ApiError>, "queryKey">
) => {
  const { t } = useTranslation();
  return useQuery({
    queryKey: storageKeys.tree(),
    queryFn: () => foldersApi.getFolderTree(),
    meta: {
      tags: ["folders", "folder-tree"],
      errorMessage: t("storage_manager.tree_error"),
    },
    ...options,
  });
};
