import {Filters, Root} from "@/types/communicationTemplates";
import {useQuery, UseQueryOptions} from "@tanstack/react-query";
import {ApiError} from "@/types/Api";
import {communicationTemplatesKeys as keys} from "@/lib/cache/communication-templates-keys";
import {communicationTemplate as api} from "@/lib/api/communicationTemplate";

export const useCommunicationTemplates = (
  filters: Filters,
  options?: Omit<UseQueryOptions<Root, ApiError>, 'queryKey'>
) => {
  return useQuery({
    queryKey: keys.list(filters),
    queryFn: () => api.index(filters),
    meta: {
      tags: ['communication-templates', 'list'],
      errorMessage: 'Error al cargar las plantillas de comunicación',
    },
    ...options,
  })
}