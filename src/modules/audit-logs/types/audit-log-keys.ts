import type { AuditLogFilters } from "./index"

export const auditLogKeys = {
  all: ['audit-logs'] as const,
  lists: () => ['audit-logs', 'lists'] as const,
  list: (filters: AuditLogFilters) => ['audit-logs', 'lists', filters] as const,
  details: () => ['audit-logs', 'detail'] as const,
  detail: (id: string | number) => ['audit-logs', 'detail', id] as const,
}
