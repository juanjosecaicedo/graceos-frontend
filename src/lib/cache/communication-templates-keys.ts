import {Filters} from "@/types/communicationTemplates";

export const communicationTemplatesKeys = {
  all: ['communication-templates'] as const,
  lists: () => ['communication-templates', 'lists'] as const,
  list: (filters: Filters) => ['communication-templates', 'lists', filters] as const,
  details: () => ['communication-templates', 'detail'] as const,
  detail: (id: string | number) => ['communication-templates', 'detail', id] as const,
}