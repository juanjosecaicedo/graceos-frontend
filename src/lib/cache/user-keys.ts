import {Filters} from "@/types/users";

export const userKeys = {
  all: ['users'] as const,
  lists: () => [userKeys.all, 'lists'] as const,
  list: (filters: Filters) => [userKeys.lists(), filters] as const,

  details: () => [userKeys.all, 'detail'] as const,
  detail: (id: string | number) => [...userKeys.details(), id] as const,
}