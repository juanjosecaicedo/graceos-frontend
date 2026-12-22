import { ApiCollection, ApiResource, BaseFilters } from "@/types/Api"
import { ContractAttributes } from "@/modules/contracts/types"

export type EmployeeStatus = "active" | "inactive" | "terminated" | "on_leave"

export const EMPLOYEE_STATUS_LABELS: Record<EmployeeStatus, string> = {
  active: "employees.statuses.active",
  inactive: "employees.statuses.inactive",
  terminated: "employees.statuses.terminated",
  on_leave: "employees.statuses.on_leave",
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
    city?: string | null
    color?: string
    avatar_url?: string | null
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

export interface EmployeeAttributes {
  member_id: number
  church_id: number
  employee_code: string | null
  position: string
  department: string | null
  status: EmployeeStatus
  hire_date: string | null
  work_schedule: string | null
  notes: string | null
  member?: MemberRef | null
  church?: ChurchRef | null
  active_contract?: { data: ApiResource<ContractAttributes> } | null
  contracts?: ApiResource<ContractAttributes>[] | null
  created_at: string
  updated_at: string
}

export interface EmployeesMeta {
  total_employees: number
  active_employees: number
  total_departments: number
  active_contracts?: number
  current_page: number
  last_page: number
  per_page: number
  total: number
}

export type EmployeeResource = ApiResource<EmployeeAttributes>
export type EmployeesCollection = ApiCollection<EmployeeAttributes, EmployeesMeta>

export interface EmployeeFilters extends BaseFilters {
  church_id?: number
  status?: string
  department?: string
  sort_by?: string
  sort_order?: "asc" | "desc"
}

export interface EmployeeCreateData {
  member_id: number
  church_id: number
  employee_code?: string
  position: string
  department?: string
  status?: EmployeeStatus
  hire_date?: string
  work_schedule?: string
  notes?: string
}

export interface EmployeeUpdateData extends Partial<Omit<EmployeeCreateData, "member_id">> {
  id: string | number
}
