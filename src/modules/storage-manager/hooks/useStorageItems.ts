import { useInfiniteQuery } from "@tanstack/react-query";
import { foldersApi } from "../api/folders";
import { filesApi } from "../api/files";
import { storageKeys } from "../types/storage-keys";
import { isGlobalView, type StorageView } from "../types/view";
import type { StorageItem } from "../types/items";
import { toFileItem, toFolderItem } from "../utils/item-mappers";

const PER_PAGE = "50";
const nextPage = (meta: { current_page: number; last_page: number }) =>
  meta.current_page < meta.last_page ? meta.current_page + 1 : undefined;

function folderParams(view: StorageView, page: number) {
  const params = new URLSearchParams({ per_page: PER_PAGE, page: String(page) });
  if (view.search) params.set("search", view.search);
  else if (view.folder_id) params.set("parent_id", view.folder_id);
  params.set("sort", view.sort === "size" ? "name" : view.sort);
  params.set("direction", view.sort === "name" ? "asc" : "desc");
  return params.toString();
}

function fileParams(view: StorageView, page: number) {
  const params = new URLSearchParams({ per_page: PER_PAGE, page: String(page) });
  if (view.search) params.set("search", view.search);
  if (view.type) params.set("type", view.type);
  if (!isGlobalView(view)) {
    if (view.folder_id) params.set("folder_id", view.folder_id);
    else params.set("root", "1");
  }
  params.set("sort", view.sort);
  params.set("direction", view.sort === "name" ? "asc" : "desc");
  return params.toString();
}

/**
 * Folders first, then files, each paginated by the API. Pages load on demand
 * (load-more sentinel) instead of silently stopping after the first page.
 */
export function useStorageItems(view: StorageView) {
  const folders = useInfiniteQuery({
    queryKey: storageKeys.folders(view),
    queryFn: ({ pageParam }) => foldersApi.getFolderContents(folderParams(view, pageParam)),
    initialPageParam: 1,
    getNextPageParam: (last) => nextPage(last.meta),
    enabled: !view.type,
  });
  const files = useInfiniteQuery({
    queryKey: storageKeys.files(view),
    queryFn: ({ pageParam }) => filesApi.getFiles(fileParams(view, pageParam)),
    initialPageParam: 1,
    getNextPageParam: (last) => nextPage(last.meta),
  });

  const folderItems = view.type ? [] : (folders.data?.pages ?? []).flatMap((p) => p.data.map(toFolderItem));
  const fileItems = (files.data?.pages ?? []).flatMap((p) => p.data.map(toFileItem));
  const items: StorageItem[] = [...folderItems, ...fileItems];
  const foldersPending = !view.type && folders.hasNextPage;

  const total =
    (view.type ? 0 : folders.data?.pages[0]?.meta.total ?? 0) + (files.data?.pages[0]?.meta.total ?? 0);

  return {
    items,
    total,
    isLoading: (!view.type && folders.isLoading) || files.isLoading,
    isError: folders.isError || files.isError,
    hasMore: Boolean(foldersPending || files.hasNextPage),
    isFetchingMore: folders.isFetchingNextPage || files.isFetchingNextPage,
    loadMore: () => (foldersPending ? folders.fetchNextPage() : files.fetchNextPage()),
  };
}
