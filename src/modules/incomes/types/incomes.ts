import { BaseFilters } from "@/types/Api";

export interface IncomesRoot {
  data: Income[]
  total: number
  page: number
  perPage: number
}


export interface Income {
  id: number
  categoryId: number
  name: string
  amount: number
  memberId?: number
  donor?: string
  date: Date
  category: {
    id: number
    name: string
    color: string
  }
  member?: {
    id: number
    firstName: string
    lastName: string
    color: string
    email: string
  }
  churchId: number,
  church: {
    id: number
    name: string
    color: string
  }
  createdAt: string
  updatedAt: string
}

export interface Member {
  id: number
  firstName: string
  lastName: string
  email: string
  color: string
}

export interface Filters extends BaseFilters {
  churchId?: number
  uninvoiced?: boolean
}

export interface CreateData extends Omit<Income, 'id' | 'category' | 'church' | 'member' | 'createdAt' | 'updatedAt'> { }
export interface UpdateData extends Partial<Omit<Income, 'id'>> { id: number }