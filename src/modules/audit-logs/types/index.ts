export type {
  AuditLogAttributes,
  AuditLogResource,
  AuditLogsCollection,
  AuditLogUser,
  AuditLogUserAttributes,
  AuditLogMetadata,
} from "@/types/auditLgs";

export interface AuditLogFilters {
  page?: number;
  per_page?: number;
  action?: string;
  entity?: string;
  success?: string;
  date_from?: string;
  date_to?: string;
  "fields[users]"?: string;
  [key: string]: unknown;
}
