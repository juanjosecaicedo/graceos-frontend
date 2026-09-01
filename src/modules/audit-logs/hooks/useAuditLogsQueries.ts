import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { ApiError } from "@/types/Api";
import { AuditLogResource, AuditLogsCollection, AuditLogFilters } from "../types";
import { AuditLogsApi } from "../api-client/audit-logs";
import { auditLogKeys } from "../types/audit-log-keys";

export const useAuditLogs = (
  filters: AuditLogFilters,
  options?: Omit<UseQueryOptions<AuditLogsCollection, ApiError>, "queryKey">
) => {
  return useQuery({
    queryKey: auditLogKeys.list(filters),
    queryFn: () => AuditLogsApi.index(filters),
    meta: {
      tags: ["audit-logs", "list"],
      errorMessage: "No se pudieron cargar los registros de auditoría",
    },
    ...options,
  });
};

export const useAuditLog = (
  id: string | number,
  options?: Omit<UseQueryOptions<AuditLogResource, ApiError>, "queryKey">
) => {
  return useQuery({
    queryKey: auditLogKeys.detail(id),
    queryFn: () => AuditLogsApi.get(id),
    meta: {
      tags: ["audit-logs", "detail"],
      errorMessage: "No se pudo cargar la información del registro de auditoría",
    },
    enabled: Boolean(id),
    ...options,
  });
};
