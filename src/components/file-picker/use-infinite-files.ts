import { InfiniteData, QueryKey, useInfiniteQuery, UseInfiniteQueryOptions } from "@tanstack/react-query"
import { filesApi } from "@/modules/storage-manager/api/files"
import type { FileCollection } from "@/modules/storage-manager/types/files"
import type { ApiError } from "@/types/Api"

export interface UseInfiniteFilesParams {
  search?: string
  extensions?: string[] | null
  folderId?: string
  perPage?: number
}

type InfiniteFilesOptions = Omit<
  UseInfiniteQueryOptions<FileCollection, ApiError, InfiniteData<FileCollection>, QueryKey, number>,
  "queryKey" | "queryFn" | "initialPageParam" | "getNextPageParam"
>

export function useInfiniteFiles(params: UseInfiniteFilesParams = {}, options?: InfiniteFilesOptions) {
  const { search, extensions, folderId, perPage = 24 } = params
  const extensionsKey = extensions?.length ? [...extensions].sort().join(",") : undefined

  return useInfiniteQuery<FileCollection, ApiError, InfiniteData<FileCollection>, QueryKey, number>({
    queryKey: ["files", "picker", "infinite", { search, extensionsKey, folderId, perPage }],
    queryFn: ({ pageParam }) =>
      filesApi.getFilesPaginated({
        page: pageParam,
        perPage,
        search,
        folderId,
        extensions: extensionsKey ? extensionsKey.split(",") : undefined,
      }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const { current_page, last_page } = lastPage.meta
      return current_page < last_page ? current_page + 1 : undefined
    },
    meta: {
      tags: ["files", "picker"],
      errorMessage: "Error al obtener los archivos",
    },
    ...options,
  })
}
