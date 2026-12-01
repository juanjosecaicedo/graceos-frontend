import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { foldersApi } from "@/modules/storage-manager/api/folders";
import { filesApi } from "@/modules/storage-manager/api/files";
import type { ApiError } from "@/types/Api";
import type { FolderTreFlat, FolderCollection, FolderResource, BreadcrumbItem } from "@/modules/storage-manager/types/folders";
import type { FileCollection } from "@/modules/storage-manager/types/files";

export const useFolderBreadcrumbs = (
  folderId: string | undefined,
  options?: Omit<UseQueryOptions<BreadcrumbItem[], ApiError>, 'queryKey'>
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
  });
};

export const useFolderContents = (
  folderId: string | undefined,
  options?: Omit<UseQueryOptions<FolderCollection, ApiError>, 'queryKey'>
) => {
  const params = new URLSearchParams();
  if (folderId && folderId !== 'undefined') {
    params.set('parent_id', folderId);
  }

  return useQuery({
    queryKey: ['folder-contents', folderId],
    queryFn: async () => foldersApi.getFolderContents(params.toString()),
    meta: {
      tags: ['folders', 'folder-contents'],
      errorMessage: 'Error al obtener el contenido de la carpeta'
    },
    ...options,
  });
};

export const useFolderDetails = (
  folderId: string | undefined,
  options?: Omit<UseQueryOptions<{ data: FolderResource }, ApiError>, 'queryKey'>
) => {
  return useQuery({
    queryKey: ['folder-details', folderId],
    queryFn: async () => foldersApi.get(folderId!),
    enabled: !!folderId,
    meta: {
      tags: ['folders', 'folder-details'],
      errorMessage: 'Error al obtener los detalles de la carpeta'
    },
    ...options,
  });
};

export const useFilesInFolder = (
  folderId: string | undefined,
  options?: Omit<UseQueryOptions<FileCollection, ApiError>, 'queryKey'>
) => {
  const params = new URLSearchParams();
  if (folderId && folderId !== 'undefined') {
    params.set('folder_id', folderId);
  }

  return useQuery({
    queryKey: ['folder-files', folderId],
    queryFn: async () => filesApi.getFiles(params.toString()),
    enabled: !!folderId,
    meta: {
      tags: ['files', 'folder-files'],
      errorMessage: 'Error al obtener los archivos de la carpeta'
    },
    ...options,
  });
};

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
  });
};
