import {Filters} from "@/types/districts";


export const districtKeys = {
  all: ['districts'] as const,
  lists: () => [districtKeys.all, 'lists'] as const,
  list: (filters: Filters) => [districtKeys.lists(), filters] as const,

  details: () => [districtKeys.all, 'detail'] as const,
  detail: (id: string | number) => [...districtKeys.details(), id] as const,
}