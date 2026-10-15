import {Filters} from "@/types/users";

export const userKeys = {
  all: ['users'] as const,
  lists: () => ['users', 'lists'] as const,
  list: (filters: Filters) => ['users', 'lists', filters] as const,
  details: () => ['users', 'detail'] as const,
  detail: (id: string | number) => ['users', 'detail', id] as const,
}