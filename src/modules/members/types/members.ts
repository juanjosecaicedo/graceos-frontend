import { BaseFilters } from "@/types/Api";

export interface MembersRoot {
  data: Member[]
  total: number
  page: number
  perPage: number
}

export interface Member {
  id: number
  firstName: string
  lastName: string
  documentType: DocumentTypes
  documentNumber: string
  email: string
  phone: string
  address: string
  birthDate: string
  age: number
  gender: string
  maritalStatus: string
  membershipDate: string
  baptized: boolean
  baptismDate: string
  spiritualLevel: string
  isPastor: boolean
  isEmployee: boolean
  employeeId: string
  position: string
  department: string
  hireDate: any
  salary: any
  employmentStatus: string
  skills: string
  availability: string
  emergencyContact: string
  status: string
  notes: string
  color: string
  churchId: number
  church: Church
  createdAt: string
  updatedAt: string
  teams: Team[]
}

export type DocumentTypes = "cedula" | "pasaporte" | "cedula_extranjeria" | "tarjeta_identidad" | "otro"

export interface Church {
  id: number
  name: string
  email: string
  address: string
  city: string
  state: string
}

export interface Team {
  id: number
  name: string
  color: string
  apkDownloadUrl: string
  createdAt: string
  updatedAt: string
}

export interface Filters extends BaseFilters {
  status?: string
  spiritualLevel?: string
  employee?: string
  churchId?: number
}

export interface CreateData extends Omit<Member, 'id' | 'createdAt' | 'updatedAt' | 'teams' | 'church'> { }
export interface UpdateData extends Partial<Omit<Member, 'id'>> { id: number }
