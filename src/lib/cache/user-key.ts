import {Filters} from "@/types/users";

export const userKey = {
  all: ['users'] as const,
  lists: () => [userKey.all, 'lists'] as const,
  list: (filters: Filters) => [userKey.lists(), filters] as const,
}