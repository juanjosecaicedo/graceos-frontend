import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { exportsApi } from "../api-client/exports";
import type { LaravelExportSchema, LaravelExportPreview } from "@/types/export";

export const useExportSchema = (
  options?: Omit<UseQueryOptions<LaravelExportSchema, Error>, "queryKey">
) => {
  return useQuery({
    queryKey: ["exports", "schema"],
    queryFn: () => exportsApi.getSchema(),
    meta: {
      tags: ["exports"],
      errorMessage: "No se pudo cargar el esquema de exportaciones.",
    },
    ...options,
  });
};

export const useExportPreview = (
  entity: string,
  filters: Record<string, string>,
  page: number,
  perPage: number,
  options?: Omit<UseQueryOptions<LaravelExportPreview, Error>, "queryKey">
) => {
  return useQuery({
    queryKey: ["exports", "preview", entity, filters, page, perPage],
    queryFn: () => exportsApi.getPreview(entity, filters, page, perPage),
    enabled: !!entity,
    meta: {
      tags: ["exports"],
      errorMessage: "No se pudo cargar la previsualización.",
    },
    ...options,
  });
};
