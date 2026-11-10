import {
  type InfiniteData, type QueryKey, useInfiniteQuery, type UseInfiniteQueryOptions,
  useQuery, type UseQueryOptions,
} from "@tanstack/react-query";
import type { ChurchesFromField, ChurchesFromFieldPaginated } from "../../types";
import type { ApiError } from "@/types/Api";
import { ChurchApi } from "../../api-client/church";
import { churchKeys } from "../../types/church-keys";

export const useChurchesFromField = (
  options?: Omit<UseQueryOptions<ChurchesFromField, ApiError>, "queryKey">
) =>
  useQuery({
    queryKey: churchKeys.fromField(),
    queryFn: () => ChurchApi.getChurchesFromField(),
    meta: { tags: ["churches", "from-field"], errorMessage: "Error al obtener las iglesias" },
    ...options,
  });

export const usePublicChurches = (
  options?: Omit<UseQueryOptions<ChurchesFromField, ApiError>, "queryKey">
) =>
  useQuery({
    queryKey: ["public-churches"],
    queryFn: () => ChurchApi.getPublicChurches(),
    meta: { tags: ["public-churches"], errorMessage: "Error al obtener las iglesias" },
    ...options,
  });

type InfiniteChurchOptions = Omit<
  UseInfiniteQueryOptions<ChurchesFromFieldPaginated, ApiError, InfiniteData<ChurchesFromFieldPaginated>, QueryKey, number>,
  "queryKey" | "queryFn" | "initialPageParam" | "getNextPageParam"
>;

export const useInfiniteChurchesFromField = (
  params: { search?: string; perPage?: number; type?: string; district_id?: string | number } = {},
  options?: InfiniteChurchOptions
) =>
  useInfiniteQuery<ChurchesFromFieldPaginated, ApiError, InfiniteData<ChurchesFromFieldPaginated>, QueryKey, number>({
    queryKey: ["churches", "from-field", "infinite", params],
    queryFn: ({ pageParam }) => ChurchApi.getChurchesFromFieldPaginated({ ...params, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => (lastPage.meta.current_page < lastPage.meta.last_page ? lastPage.meta.current_page + 1 : undefined),
    meta: { tags: ["churches", "from-field"], errorMessage: "Error al obtener las iglesias" },
    ...options,
  });

export const useInfinitePublicChurches = (
  params: { search?: string; perPage?: number } = {},
  options?: InfiniteChurchOptions
) =>
  useInfiniteQuery<ChurchesFromFieldPaginated, ApiError, InfiniteData<ChurchesFromFieldPaginated>, QueryKey, number>({
    queryKey: ["public-churches", "infinite", params],
    queryFn: ({ pageParam }) => ChurchApi.getPublicChurchesPaginated({ ...params, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => (lastPage.meta.current_page < lastPage.meta.last_page ? lastPage.meta.current_page + 1 : undefined),
    meta: { tags: ["public-churches"], errorMessage: "Error al obtener las iglesias" },
    ...options,
  });
