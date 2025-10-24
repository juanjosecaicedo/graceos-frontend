import {Filters} from "@/types/districts";


export const districtKeys = {
  all: ['districts'] as const,
  lists: () => ['districts', 'lists'] as const,
  list: (filters: Filters) => ['districts', 'lists', filters] as const,

  details: () => ['districts', 'detail'] as const,
  detail: (id: string | number) => ['districts', 'detail', id] as const,
}