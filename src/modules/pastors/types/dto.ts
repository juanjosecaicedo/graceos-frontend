import { ApiCollection, ApiResource, BaseFilters } from "@/types/Api"
import type { PastorAttributes, PastoralRole, PastorStatus } from "./index"

export interface PastorsMeta {
  total_pastors: number
  active_pastors: number
  active_contracts?: number
  current_page: number
  last_page: number
  per_page: number
  total: number
}

export type PastorResource = ApiResource<PastorAttributes>
export type PastorsCollection = ApiCollection<PastorAttributes, PastorsMeta>

export interface PastorFilters extends BaseFilters {
  church_id?: number
  status?: string
  pastoral_role?: string
  sort_by?: string
  sort_order?: "asc" | "desc"
}

export interface PastorCreateData {
  member_id: number
  church_id: number
  pastoral_role: PastoralRole
  status?: PastorStatus
  ordination_date?: string
  ordination_church?: string
  credential_number?: string
  credential_expiry_date?: string
  bio?: string
  notes?: string
}

export interface PastorUpdateData extends Partial<Omit<PastorCreateData, "member_id">> {
  id: string | number
}

