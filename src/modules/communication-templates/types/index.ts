import { ApiCollection, ApiResource, BaseFilters } from "@/types/Api"

export interface CommunicationTemplateAttributes {
  name: string
  type: 'email' | 'whatsapp'
  subject?: string | null
  content: string
  entity_type: string
  key: string
  locale: string
  church_id: number
  church: {
    data: {
      name: string
      email: string
      city: string
      address: string
    }
  }
  created_at: string
  updated_at: string
}

export type CommunicationTemplateResource = ApiResource<CommunicationTemplateAttributes>
export type CommunicationTemplatesCollection = ApiCollection<CommunicationTemplateAttributes>

export interface EntityType {
  key: string
  label: string
}

export interface EntityTypesResponse {
  data: EntityType[]
}

export interface EntityVariables {
  entity_type: string
  label: string
  columns: string[]
  custom_variables: string[]
}

export interface Filters extends BaseFilters {
  type?: string
  church_id?: number
}

export interface CreateData {
  name: string
  type: 'email' | 'whatsapp'
  subject?: string
  content: string
  entity_type: string
  locale: string
  church_id?: number
}

export interface UpdateData extends Partial<CreateData> {
  id: string | number
}

export interface CommunicationTemplateKeysResponse {
  data: CommunicationTemplateKey[]
}

export interface CommunicationTemplateKey {
  key: string
  label: string
  entity_type: string
}