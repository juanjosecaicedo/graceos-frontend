import { Filters, ChurchResponsiblesFilters } from "@/modules/churches/types";

export const churchKeys = {
  all: ['churches'] as const,
  lists: () => ['churches', 'lists'] as const,
  list: (filters: Filters) => ['churches', 'lists', filters] as const,
  details: () => ['churches', 'detail'] as const,
  detail: (id: string | number) => ['churches', 'detail', id] as const,
  meta: (id: string | number) => ['churches', 'detail', id, 'meta'] as const,
  responsibles: () => ['churches', 'responsibles'] as const,
  responsiblesList: (filters: ChurchResponsiblesFilters) => ['churches', 'responsibles', filters] as const,
  fromField: () => ['churches', 'from-field'] as const,
  tree: (params?: { district_id?: string | number; status?: string }) =>
    params ? (['churches', 'tree', params] as const) : (['churches', 'tree'] as const),
}
