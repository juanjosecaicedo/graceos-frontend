import {BaseFilters} from "@/types/Api";

export interface Root {
  data: District[]
  total: number
  page: number
  perPage: number
}

export interface District {
  id: number| string
  name: string
  description: string
  assignedChurches?: AssignedChurch[]
  createdAt: string
  updatedAt: string
}

export interface AssignedChurch {
  id: number
  name: string
  type: string
}

export interface Filters extends BaseFilters{

}

export type CreateData = Omit<District, 'id' | 'createdAt' | 'updatedAt'>

export interface UpdateData extends Partial<District> {
  id: number|string
}