import {BaseFilters} from "@/types/Api";

export interface Root {
  data: Daum[]
  total: number
  page: number
  perPage: number
}

export interface Daum {
  id: number
  churchId: number
  church: Church
  email: string
  firstName: string
  lastName: string
  phone: string
  avatar: any
  color: string
  roleId: number
  role: Role
  assignedChurches: any
  notes: string
  isGlobal: boolean
  status: "activo" | "inactivo" | "pendiente"
  createdAt: string
  updatedAt: string
}

export interface Church {
  name: string
  type: string
}

export interface Role {
  name: string
  color: string
  systemRole: boolean
}

export interface Filters extends BaseFilters {
  role?: string
  status?: string
}

export type CreateData  = Omit<Daum, 'id' | 'createdAt' | 'updatedAt'>

export interface UpdateData extends Partial<Daum> {
  id: number
}