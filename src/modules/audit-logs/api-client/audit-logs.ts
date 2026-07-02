import { CrudApi } from "@/lib/api/CrudApi";
import { AuditLogResource, AuditLogsCollection, AuditLogFilters } from "../types";

class AuditLogsClient extends CrudApi<
  AuditLogResource,
  AuditLogsCollection,
  AuditLogFilters,
  unknown,
  unknown
> {
  constructor() {
    super("/api", "/audit-logs");
  }
}

export const AuditLogsApi = new AuditLogsClient();
