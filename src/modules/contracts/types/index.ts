import { ApiCollection, ApiResource, BaseFilters } from "@/types/Api"

export type ContractType =
  | "permanent"
  | "temporary"
  | "part_time"
  | "volunteer"
  | "contractor"
  | "intern"

export type ContractStatus = "active" | "expired" | "terminated" | "pending"

export type SalaryType = "monthly" | "weekly" | "biweekly" | "annual" | "hourly"

export const CONTRACT_TYPE_LABELS: Record<ContractType, string> = {
  permanent: "contracts.types.permanent",
  temporary: "contracts.types.temporary",
  part_time: "contracts.types.part_time",
  volunteer: "contracts.types.volunteer",
  contractor: "contracts.types.contractor",
  intern: "contracts.types.intern",
}

export const CONTRACT_STATUS_LABELS: Record<ContractStatus, string> = {
  active: "contracts.statuses.active",
  expired: "contracts.statuses.expired",
  terminated: "contracts.statuses.terminated",
  pending: "contracts.statuses.pending",
}

export const SALARY_TYPE_LABELS: Record<SalaryType, string> = {
  monthly: "contracts.salary_types.monthly",
  weekly: "contracts.salary_types.weekly",
  biweekly: "contracts.salary_types.biweekly",
  annual: "contracts.salary_types.annual",
  hourly: "contracts.salary_types.hourly",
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
  contractable_type?: string
  contractable_id?: number
  pastor_id?: number
  employee_id?: number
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
  church?: ChurchRef | null
  created_at: string
  updated_at: string
}

export type ContractResource = ApiResource<ContractAttributes>
export type ContractsCollection = ApiCollection<ContractAttributes>

export interface ContractCreateData {
  contract_type: ContractType
  status?: ContractStatus
  start_date: string
  end_date?: string | null
  salary?: string | number | null
  salary_currency?: string
  salary_type?: SalaryType
  benefits?: string[]
  notes?: string | null
  church_id: number
  [key: string]: unknown
}

export interface ContractUpdateData extends Partial<ContractCreateData> {
  id: string | number
}

export interface ContractFilters extends BaseFilters {
  status?: ContractStatus
  contract_type?: ContractType
  church_id?: number
}
