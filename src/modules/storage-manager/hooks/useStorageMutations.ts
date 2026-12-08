import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import { foldersApi, type FolderSaveData } from "../api/folders";
import { filesApi } from "../api/files";
import { storageKeys } from "../types/storage-keys";
import type { StorageItem } from "../types/items";
import { plural } from "../utils/plural";

const errorText = (error: unknown) => (error instanceof Error ? error.message : undefined);

const moveOne = (item: StorageItem, target: number | null) =>
  item.type === "folder" ? foldersApi.update(item.id, { parent_id: target }) : filesApi.update(item.id, { folder_id: target });

/** Create, rename, move and delete, each with toast feedback and a refresh of the listings and the tree. */
export function useStorageMutations() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const refresh = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: storageKeys.all }),
      queryClient.invalidateQueries({ queryKey: storageKeys.tree() }),
    ]);
  const fail = (key: string) => (error: unknown) => toast.error(t(key), { description: errorText(error) });

  const createFolder = useMutation({
    mutationFn: (data: FolderSaveData) => foldersApi.create(data),
    onSuccess: (_, data) => toast.success(t("storage_manager.toast.folder_created", { name: data.name ?? "" })),
    onError: fail("storage_manager.toast.folder_create_error"),
    onSettled: refresh,
  });

  const rename = useMutation({
    mutationFn: ({ item, name }: { item: StorageItem; name: string }) =>
      item.type === "folder" ? foldersApi.update(item.id, { name }) : filesApi.update(item.id, { name }),
    onSuccess: () => toast.success(t("storage_manager.toast.renamed")),
    onError: fail("storage_manager.toast.rename_error"),
    onSettled: refresh,
  });

  const move = useMutation({
    mutationFn: async ({ items, target }: { items: StorageItem[]; target: number | null }) => {
      const results = await Promise.allSettled(items.map((item) => moveOne(item, target)));
      const failed = results.filter((r) => r.status === "rejected");
      if (failed.length) throw (failed[0] as PromiseRejectedResult).reason;
    },
    onSuccess: (_, { items }) => toast.success(plural(t, "storage_manager.toast.moved", items.length)),
    onError: fail("storage_manager.toast.move_error"),
    onSettled: refresh,
  });

  const remove = useMutation({
    mutationFn: async (items: StorageItem[]) => {
      const results = await Promise.allSettled(
        items.map((item) => (item.type === "folder" ? foldersApi.delete(item.id) : filesApi.delete(item.id)))
      );
      const failed = results.filter((r) => r.status === "rejected");
      if (failed.length) throw (failed[0] as PromiseRejectedResult).reason;
    },
    onSuccess: (_, items) => toast.success(plural(t, "storage_manager.toast.deleted", items.length)),
    onError: fail("storage_manager.toast.delete_error"),
    onSettled: refresh,
  });

  return { createFolder, rename, move, remove };
}
