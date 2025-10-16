import {BaseFilters} from "@/types/Api";

export interface Root {
  data: User[]
  total: number
  page: number
  perPage: number
}

export interface User {
  id: number | string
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
  assignedChurches: null | {
    id: number
    name: string
    type: string
  }[]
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
  roleId?: string
  status?: string
}

export type CreateData  = Omit<User, 'id' | 'createdAt' | 'updatedAt'>

export interface UpdateData extends Partial<User> {
  id: number
}