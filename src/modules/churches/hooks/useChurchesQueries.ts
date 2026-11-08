import { InfiniteData, QueryKey, useInfiniteQuery, UseInfiniteQueryOptions, useQuery, UseQueryOptions } from "@tanstack/react-query"
import { ChurchResource, ChurchesCollection, ChurchesFromField, ChurchesFromFieldPaginated, ChurchMetasResponse, ChurchResponsiblesFilters, ChurchResponsiblesResponse, Filters, ChurchTreeResponse } from "../types"
import { ApiError } from "@/types/Api"
import { ChurchApi } from "../api-client/church"
import { churchKeys } from "../types/church-keys"

export const useChurchTree = (
  params: { district_id?: string | number; status?: string } = {},
  options?: Omit<UseQueryOptions<ChurchTreeResponse, ApiError>, 'queryKey'>
) => {
  return useQuery({
    queryKey: churchKeys.tree(params),
    queryFn: () => ChurchApi.getTree(params),
    meta: {
      tags: ['churches', 'tree'],
      errorMessage: 'Error al obtener el árbol de iglesias'
    },
    ...options
  })
}

export const useChurchResponsibles = (
  filters: ChurchResponsiblesFilters,
  options?: Omit<UseQueryOptions<ChurchResponsiblesResponse, ApiError>, 'queryKey'>
) => {
  return useQuery({
    queryKey: churchKeys.responsiblesList(filters),
    queryFn: () => ChurchApi.getResponsibles(filters),
    meta: {
      tags: ['churches', 'responsibles'],
      errorMessage: 'Error al obtener las iglesias'
    },
    ...options
  })
}

export const useChurch = (
  id?: string | number,
  options?: Omit<UseQueryOptions<{ data: ChurchResource }, ApiError>, 'queryKey'>
) => {
  return useQuery({
    queryKey: churchKeys.detail(id ?? ''),
    queryFn: () => ChurchApi.get(id!),
    enabled: !!id,
    meta: {
      tags: ['churches'],
      errorMessage: 'Error al obtener la iglesia'
    },
    ...options
  })
}

export const useChurches = (
  filters: Filters,
  options?: Omit<UseQueryOptions<ChurchesCollection, ApiError>, 'queryKey'>
) => {
  return useQuery({
    queryKey: churchKeys.list(filters),
    queryFn: () => ChurchApi.index(filters),
    meta: {
      tags: ['churches'],
      errorMessage: 'Error al obtener las iglesias'
    },
    ...options
  })
}

export const useChurchMetas = (
  churchId?: number | string,
  options?: Omit<UseQueryOptions<ChurchMetasResponse, ApiError>, 'queryKey'>
) => {
  return useQuery({
    queryKey: churchKeys.meta(churchId ?? ''),
    queryFn: () => ChurchApi.getMetas(churchId!),
    enabled: !!churchId,
    ...options
  })
}

export const useChurchesFromField = (
  options?: Omit<UseQueryOptions<ChurchesFromField, ApiError>, 'queryKey'>
) => {
  return useQuery({
    queryKey: churchKeys.fromField(),
    queryFn: () => ChurchApi.getChurchesFromField(),
    meta: {
      tags: ['churches', 'from-field'],
      errorMessage: 'Error al obtener las iglesias'
    },
    ...options
  })
}

export const usePublicChurches = (
  options?: Omit<UseQueryOptions<ChurchesFromField, ApiError>, 'queryKey'>
) => {
  return useQuery({
    queryKey: ['public-churches'],
    queryFn: () => ChurchApi.getPublicChurches(),
    meta: {
      tags: ['public-churches'],
      errorMessage: 'Error al obtener las iglesias'
    },
    ...options
  })
}

type InfiniteChurchOptions = Omit<
  UseInfiniteQueryOptions<ChurchesFromFieldPaginated, ApiError, InfiniteData<ChurchesFromFieldPaginated>, QueryKey, number>,
  'queryKey' | 'queryFn' | 'initialPageParam' | 'getNextPageParam'
>

export const useInfiniteChurchesFromField = (
  params: { search?: string; perPage?: number; type?: string; district_id?: string | number } = {},
  options?: InfiniteChurchOptions
) => {
  return useInfiniteQuery<ChurchesFromFieldPaginated, ApiError, InfiniteData<ChurchesFromFieldPaginated>, QueryKey, number>({
    queryKey: ['churches', 'from-field', 'infinite', params],
    queryFn: ({ pageParam }) =>
      ChurchApi.getChurchesFromFieldPaginated({ ...params, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const { current_page, last_page } = lastPage.meta
      return current_page < last_page ? current_page + 1 : undefined
    },
    meta: {
      tags: ['churches', 'from-field'],
      errorMessage: 'Error al obtener las iglesias'
    },
    ...options
  })
}

export const useInfinitePublicChurches = (
  params: { search?: string; perPage?: number } = {},
  options?: InfiniteChurchOptions
) => {
  return useInfiniteQuery<ChurchesFromFieldPaginated, ApiError, InfiniteData<ChurchesFromFieldPaginated>, QueryKey, number>({
    queryKey: ['public-churches', 'infinite', params],
    queryFn: ({ pageParam }) =>
      ChurchApi.getPublicChurchesPaginated({ ...params, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const { current_page, last_page } = lastPage.meta
      return current_page < last_page ? current_page + 1 : undefined
    },
    meta: {
      tags: ['public-churches'],
      errorMessage: 'Error al obtener las iglesias'
    },
    ...options
  })
}
