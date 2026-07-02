import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { ApiError } from "@/types/Api";
import { AuditLogsCollection, AuditLogFilters } from "../types";
import { AuditLogsApi } from "../api-client/audit-logs";

export const useAuditLogs = (
  filters: AuditLogFilters,
  options?: Omit<UseQueryOptions<AuditLogsCollection, ApiError>, "queryKey">
) => {
  return useQuery({
    queryKey: ["audit-logs", "index", filters],
    queryFn: () => AuditLogsApi.index(filters),
    meta: {
      tags: ["audit-logs"],
      errorMessage: "No se pudieron cargar los registros de auditoría",
    },
    ...options,
  });
};
