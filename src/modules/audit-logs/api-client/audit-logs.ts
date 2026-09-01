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

  override async get(id: string | number): Promise<AuditLogResource> {
    const res = await this.request<{ data: AuditLogResource } | AuditLogResource>(`${this.resourcePath}/${id}`);
    return (res as { data: AuditLogResource }).data ?? (res as AuditLogResource);
  }

  override async index(filters?: AuditLogFilters): Promise<AuditLogsCollection> {
    const params = new URLSearchParams();
    if (filters?.page) params.set("page", String(filters.page));
    if (filters?.per_page) params.set("per_page", String(filters.per_page));
    if (filters?.action && filters.action !== "all") params.set("action", filters.action);
    if (filters?.entity && filters.entity !== "all") params.set("entity", filters.entity);
    if (filters?.success && filters.success !== "all") params.set("success", filters.success);
    if (filters?.date_from) params.set("date_from", filters.date_from);
    if (filters?.date_to) params.set("date_to", filters.date_to);

    const qs = params.toString();
    return this.request<AuditLogsCollection>(`${this.resourcePath}${qs ? `?${qs}` : ''}`);
  }
}

export const AuditLogsApi = new AuditLogsClient();
