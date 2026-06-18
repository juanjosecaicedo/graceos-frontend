import { ApiCollection, ApiResource, BaseFilters } from "@/types/Api"

export type PastoralRole =
  | "senior_pastor"
  | "associate_pastor"
  | "assistant_pastor"
  | "youth_pastor"
  | "worship_pastor"
  | "children_pastor"
  | "executive_pastor"
  | "missions_pastor"

export type PastorStatus = "active" | "inactive" | "retired" | "suspended" | "on_leave"

export type ContractType = "permanent" | "temporary" | "part_time" | "volunteer"

export type ContractStatus = "active" | "expired" | "terminated" | "pending"

export type SalaryType = "monthly" | "weekly" | "biweekly" | "annual"

export const PASTORAL_ROLE_LABELS: Record<PastoralRole, string> = {
  senior_pastor: "Pastor Principal",
  associate_pastor: "Pastor Asociado",
  assistant_pastor: "Pastor Auxiliar",
  youth_pastor: "Pastor de Jóvenes",
  worship_pastor: "Pastor de Alabanza",
  children_pastor: "Pastor de Niños",
  executive_pastor: "Pastor Ejecutivo",
  missions_pastor: "Pastor de Misiones",
}

export const PASTOR_STATUS_LABELS: Record<PastorStatus, string> = {
  active: "Activo",
  inactive: "Inactivo",
  retired: "Retirado",
  suspended: "Suspendido",
  on_leave: "En Licencia",
}

export const CONTRACT_TYPE_LABELS: Record<ContractType, string> = {
  permanent: "Permanente",
  temporary: "Temporal",
  part_time: "Medio Tiempo",
  volunteer: "Voluntario",
}

export const CONTRACT_STATUS_LABELS: Record<ContractStatus, string> = {
  active: "Activo",
  expired: "Vencido",
  terminated: "Terminado",
  pending: "Pendiente",
}

export const SALARY_TYPE_LABELS: Record<SalaryType, string> = {
  monthly: "Mensual",
  weekly: "Semanal",
  biweekly: "Quincenal",
  annual: "Anual",
}

export interface MemberRef {
  data: {
    id: number
    first_name: string
    last_name: string
    full_name?: string
    email: string | null
    phone: string | null
    address?: string | null
    color?: string
  }
}

export interface ChurchRef {
  data: {
    id?: number
    name: string
    address: string | null
    email: string | null
  }
}

export interface ContractAttributes {
  pastor_id: number
  contract_type: ContractType
  status: ContractStatus
  start_date: string
  end_date: string | null
  salary: string | null
  salary_currency: string | null
  salary_type: SalaryType | null
  benefits: string[]
  notes: string | null
  church_id: number | null
  church: ChurchRef | null
  created_at: string
  updated_at: string
}

export interface ChurchHistoryAttributes {
  pastor_id: number
  church_id: number | null
  church_name: string
  church_location: string | null
  role: string
  start_date: string
  end_date: string | null
  is_current: boolean
  reason_for_leaving: string | null
  notes: string | null
  church: ChurchRef | null
  created_at: string
  updated_at: string
}

export interface PastorAttributes {
  member_id: number
  pastoral_role: PastoralRole
  status: PastorStatus
  ordination_date: string | null
  ordination_church: string | null
  credential_number: string | null
  credential_expiry_date: string | null
  bio: string | null
  notes: string | null
  church_id: number | null
  member: MemberRef | null
  church: ChurchRef | null
  active_contract: { data: ApiResource<ContractAttributes> } | null
  church_histories?: ApiResource<ChurchHistoryAttributes>[]
  created_at: string
  updated_at: string
}

export interface PastorsMeta {
  total_pastors: number
  active_pastors: number
  current_page: number
  last_page: number
  per_page: number
  total: number
}

export type PastorResource = ApiResource<PastorAttributes>
export type PastorsCollection = ApiCollection<PastorAttributes, PastorsMeta>

export type ContractResource = ApiResource<ContractAttributes>
export type ContractsCollection = ApiCollection<ContractAttributes>

export type ChurchHistoryResource = ApiResource<ChurchHistoryAttributes>
export type ChurchHistoriesCollection = ApiCollection<ChurchHistoryAttributes>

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

export interface ContractCreateData {
  pastor_id: number
  church_id: number
  contract_type: ContractType
  status?: ContractStatus
  start_date: string
  end_date?: string | null
  salary?: number | string
  salary_currency?: string
  salary_type?: SalaryType
  benefits?: string[]
  notes?: string
}

export interface ContractUpdateData extends Partial<Omit<ContractCreateData, "pastor_id">> {
  id: string | number
}

export interface ChurchHistoryCreateData {
  pastor_id: number
  church_id?: number | null
  church_name: string
  church_location?: string
  role: string
  start_date: string
  end_date?: string | null
  is_current?: boolean
  reason_for_leaving?: string | null
  notes?: string | null
}

export interface ChurchHistoryUpdateData extends Partial<Omit<ChurchHistoryCreateData, "pastor_id">> {
  id: string | number
}
