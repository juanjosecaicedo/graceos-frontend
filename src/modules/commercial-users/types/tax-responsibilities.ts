import {BaseFilters} from "@/types/Api";

export interface Root {
  data: Responsibility[]
  total: number
  page: number
  perPage: number
}

export interface Responsibility {
  id: number
  name: string
  createdAt: string
  updatedAt: string
}

export interface Filters extends BaseFilters {
}

export type CreateData = Omit<Responsibility, 'id' | 'createdAt' | 'updatedAt'>

export interface UpdateData extends Partial<Responsibility> {
  id: number
}