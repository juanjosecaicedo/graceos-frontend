import type { RoleFilters } from "@/modules/roles/types";

export const roleKeys = {
  all: ["roles"] as const,
  lists: () => ["roles", "lists"] as const,
  list: (filters: RoleFilters) => ["roles", "lists", filters] as const,
  details: () => ["roles", "detail"] as const,
  detail: (id: string | number) => ["roles", "detail", id] as const,
  field: () => ["roles", "field"] as const,
};
