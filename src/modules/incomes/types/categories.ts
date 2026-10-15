import {BaseFilters} from "@/types/Api";

export interface Root {
  data: IncomeCategory[]
  total: number
  page: number
  perPage: number
}


interface IncomeCategory {
  id: number
  name: string
  description: string
  visible: boolean
  color: string,
  createdAt: string
  updatedAt: string
}

export interface Filters extends BaseFilters {
}