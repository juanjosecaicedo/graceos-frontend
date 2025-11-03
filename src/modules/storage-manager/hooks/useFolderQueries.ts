import {useQuery, UseQueryOptions} from "@tanstack/react-query";
import {foldersApi} from "@/modules/storage-manager/api/folders";
import {ApiError} from "@/types/Api";
import {FolderTreFlat, FolderWithFIles} from "@/modules/storage-manager/types/folders";

export const useFolderBreadcrumbs = (
  folderId: string| undefined,
  options?: Omit<UseQueryOptions<any, ApiError>, 'queryKey'>
) => {
  return useQuery({
    queryKey: ['folder-breadcrumbs', folderId],
    queryFn: async () => folderId ? await foldersApi.getFolderPath(folderId) : Promise.resolve([]),
    enabled: !!folderId,
    meta: {
      tags: ['folders', 'folder-breadcrumbs'],
      errorMessage: 'Error al obtener la ruta de la carpeta'
    },
    ...options,
  })
}

export const useFolderContents = (
  folderId: string | undefined,
  options?: Omit<UseQueryOptions<FolderWithFIles, ApiError>, 'queryKey'>
) => {

  const params = new URLSearchParams();
  if (folderId && folderId !== 'undefined' && folderId !== null && folderId !== undefined) {
    params.set('parentId', folderId);
  } else {
    params.set('parentId', 'null');
  }

  return useQuery({
    queryKey: ['folder-contents', folderId],
    queryFn: async () => await foldersApi.getFolderContents(params.toString()),
    meta: {
      tags: ['folders', 'folder-contents'],
      errorMessage: 'Error al obtener el contenido de la carpeta'
    },
    ...options,
  })
}

export const useFolderTree = (
  options?: Omit<UseQueryOptions<{ data: FolderTreFlat[] }, ApiError>, 'queryKey'>
) => {
  return useQuery({
    queryKey: ['folder-tree'],
    queryFn: () => foldersApi.getFolderTree(),
    meta: {
      tags: ['folders', 'folder-tree'],
      errorMessage: 'Error al obtener el árbol de carpetas'
    },
    ...options,
  })
}