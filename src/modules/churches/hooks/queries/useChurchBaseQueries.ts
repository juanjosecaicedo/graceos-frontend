import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import type {
  ChurchMetasResponse, ChurchResource, ChurchResponsiblesFilters,
  ChurchResponsiblesResponse, ChurchTreeResponse, ChurchesCollection, Filters,
} from "../../types";
import type { ApiError } from "@/types/Api";
import { ChurchApi } from "../../api-client/church";
import { churchKeys } from "../../types/church-keys";

export const useChurchTree = (
  params: { district_id?: string | number; status?: string } = {},
  options?: Omit<UseQueryOptions<ChurchTreeResponse, ApiError>, "queryKey">
) =>
  useQuery({
    queryKey: churchKeys.tree(params),
    queryFn: () => ChurchApi.getTree(params),
    meta: { tags: ["churches", "tree"], errorMessage: "Error al obtener el árbol de iglesias" },
    ...options,
  });

export const useChurchResponsibles = (
  filters: ChurchResponsiblesFilters,
  options?: Omit<UseQueryOptions<ChurchResponsiblesResponse, ApiError>, "queryKey">
) =>
  useQuery({
    queryKey: churchKeys.responsiblesList(filters),
    queryFn: () => ChurchApi.getResponsibles(filters),
    meta: { tags: ["churches", "responsibles"], errorMessage: "Error al obtener las iglesias" },
    ...options,
  });

export const useChurch = (
  id?: string | number,
  options?: Omit<UseQueryOptions<{ data: ChurchResource }, ApiError>, "queryKey">
) =>
  useQuery({
    queryKey: churchKeys.detail(id ?? ""),
    queryFn: () => ChurchApi.get(id!),
    enabled: !!id,
    meta: { tags: ["churches"], errorMessage: "Error al obtener la iglesia" },
    ...options,
  });

export const useChurches = (
  filters: Filters,
  options?: Omit<UseQueryOptions<ChurchesCollection, ApiError>, "queryKey">
) =>
  useQuery({
    queryKey: churchKeys.list(filters),
    queryFn: () => ChurchApi.index(filters),
    meta: { tags: ["churches"], errorMessage: "Error al obtener las iglesias" },
    ...options,
  });

export const useChurchMetas = (
  churchId?: number | string,
  options?: Omit<UseQueryOptions<ChurchMetasResponse, ApiError>, "queryKey">
) =>
  useQuery({
    queryKey: churchKeys.meta(churchId ?? ""),
    queryFn: () => ChurchApi.getMetas(churchId!),
    enabled: !!churchId,
    ...options,
  });
