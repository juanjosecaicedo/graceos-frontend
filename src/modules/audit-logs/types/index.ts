
import type { ApiCollection, ApiResource } from "@/types/Api"

export interface AuditLogUserAttributes {
  name: string
  email: string
  avatar?: string
}

export interface AuditLogUser {
  data: ApiResource<AuditLogUserAttributes> | null
}

export interface AuditLogMetadata {
  before?: Record<string, unknown>
  after?: Record<string, unknown>
  [key: string]: unknown
}

export interface AuditLogAttributes {
  action: string
  entity: string
  entity_id: string | null
  label: string
  description: string | null
  metadata: AuditLogMetadata | null
  ip: string | null
  user_agent: string | null
  success: boolean
  user_id: number | null
  church_id: number | null
  user: AuditLogUser | null
  church: unknown | null
  created_at: string
  updated_at: string
}

export interface AuditLogMeta {
  entities: {
    key: string
    label: string
  }[]
}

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


export type AuditLogResource = ApiResource<AuditLogAttributes>
export type AuditLogsCollection = ApiCollection<AuditLogAttributes, AuditLogMeta>
