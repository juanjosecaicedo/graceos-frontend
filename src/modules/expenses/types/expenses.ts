import { BaseFilters, BaseRootResponse } from "@/types/Api"

export interface ExpensesRoot extends BaseRootResponse {
  data: Expense[]
}

export interface Expense {
  id: number
  categoryId: number
  name: string
  amount: number,
  memberId?: number
  date: Date
  category: {
    id: number
    name: string
    color: string
  }
  createdAt: string
  updatedAt: string
}

export interface Filters extends BaseFilters {
  categoryId?: number
}

export type CreateData = Omit<Expense, 'id' | 'createdAt' | 'updatedAt' | 'category'>
export interface UpdateData extends Partial<Omit<Expense, 'createdAt' | 'updatedAt' | 'category'>> { id: number }