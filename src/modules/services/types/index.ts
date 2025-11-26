import { BaseFilters, BaseRootResponse } from "@/types/Api"


export interface Root extends BaseRootResponse {
  data: Service[]
}


export interface Service {
  id: number
  name: string
  description?: string
  time: string
  day: number
  churchId?: number
  church?: {
    name: string
    type: string
    color: string
  }
  expectedAttendees?: number
  createdAt: string
  updatedAt: string
}

export interface Filters extends BaseFilters {
  churchId?: number
  day?: number
}

export interface CreateData extends Omit<Service, 'id' | 'church' | 'createdAt' | 'updatedAt'> { }
export interface UpdateData extends Partial<Omit<Service, 'church' | 'createdAt' | 'updatedAt'>> { id: number }