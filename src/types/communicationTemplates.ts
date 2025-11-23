import { BaseFilters } from "@/types/Api";

export interface Filters extends BaseFilters {
  type?: string;
  churchId?: number;
}


export interface Root {
  total: number
  page: number
  perPage: number
  data: CommunicationTemplate[]
}

export interface CommunicationTemplate {
  id: number
  churchId?: number
  church?: {
    id: number
    name: string
    type: string
  }
  name: string
  type: 'email' | 'whatsapp'
  subject?: string
  content: string
  locale: string
  entityType: string
  createdAt: string
  updatedAt: string
}

export type CreateData = Omit<CommunicationTemplate, 'id' | 'church' | 'createdAt' | 'updatedAt'>

export interface UpdateData extends Partial<CommunicationTemplate> {
  id: number
}