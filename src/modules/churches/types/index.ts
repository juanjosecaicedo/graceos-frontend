import { FileAttributes } from "@/modules/storage-manager/types/files";
import { ApiCollection, ApiLinks, ApiMeta, ApiResource, BaseFilters } from "@/types/Api";

export interface ChurchAttributes {
  name: string
  type: 'church' | 'child_church' | 'cell' | 'preaching_point' | 'mission_field'
  country: string
  city: string
  address: string
  state: string
  email: string | null
  foundation_date: string | null
  status: 'active' | 'development' | 'inactive' | 'closed'
  latitude: string | null
  longitude: string | null
  color: string | null
  district_id: number | null
  parent_id: number | null
  responsible_id: number | null
  assistant_id: number | null
  parent?: {
    data: ChurchParent
  }
  logo_id?: number | null
  logo?: {
    data: {
      attributes: FileAttributes
    }
  }
  district: { data: { name: string } } | null
  meta_data: ChurchMetaData
  created_at: string
  updated_at: string
}

export type ChurchResource = ApiResource<ChurchAttributes>
export type ChurchesCollection = ApiCollection<ChurchAttributes>

export interface Filters extends BaseFilters {
  country?: string
  status?: string
  type?: string
  district_id?: number
  parent_id?: number
}

export interface CreateData {
  name: string
  type: string
  country: string
  city: string
  address?: string
  state?: string
  email?: string
  foundation_date?: string
  status: string
  latitude?: string | null
  longitude?: string | null
  color?: string
  district_id?: number | null
  parent_id?: number | null
  responsible_id?: number | null
  assistant_id?: number | null
  logo_id?: number | null
}

export interface UpdateData extends Partial<CreateData> {
  id: string | number
}

export interface ChurchMetas {
  currency?: string
  website_url?: string
  phone?: string
  cost_center?: string
  income_document?: string
  enable_birthday_messages?: string
  enable_service_reminders?: string
  enable_public_registration_members?: string
  enable_welcome_message_new_members?: string
  enable_event_notifications?: string
  birthday_mail_template?: string
  service_reminders_mail_template?: string
  welcome_new_members_mail_template?: string
  new_event_mail_template?: string
  update_event_mail_template?: string
  cancelled_event_mail_template?: string
  reminder_event_mail_template?: string
  enable_news_notifications?: string
  news_mail_template?: string
  [key: string]: string | undefined
}

export interface ChurchMetasResponse {
  metas: ChurchMetas
}

export interface ChurchFromFieldAttributes {
  name: string
  type: string
  city: string
  address: string
  state: string
  email: string | null
  latitude: string | null
  longitude: string | null
  color: string | null
  district_id?: number
  created_at: string
}

export interface ChurchFromFieldResource {
  id: string
  type: string
  attributes: ChurchFromFieldAttributes
}

export interface ChurchesFromField {
  data: ChurchFromFieldResource[]
}

export interface ChurchesFromFieldPaginated {
  data: ChurchFromFieldResource[]
  links: ApiLinks
  meta: ApiMeta
}

export interface ChurchResponsibleChurchData {
  name?: string | null
  address?: string | null
  email?: string | null
}

export interface ChurchResponsibleAttributes {
  first_name?: string | null
  last_name?: string | null
  full_name?: string | null
  email?: string | null
  phone?: string | null
  color?: string | null
  status?: string | null
  church_id?: number | null
  churches?: string | null
  church?: {
    data?: ChurchResponsibleChurchData | null
  } | null
}

export type ChurchResponsibleApiResource = ApiResource<ChurchResponsibleAttributes>

export interface ChurchResponsible {
  id: string | number
  fullName: string
  churches: string
  firstName: string
  lastName: string
  phone: string
  email: string
  color: string
  status: string
  churchName: string
  churchAddress: string
  churchEmail: string
}

export interface ChurchResponsiblesFilters {
  perPage?: number
  page?: number
  church_id?: number | string
  type?: string
  status?: string
  search?: string
}

export interface ChurchResponsiblesApiResponse {
  data: ChurchResponsibleApiResource[]
  links: ApiLinks
  meta: ApiMeta
}

export interface ChurchResponsiblesResponse {
  data: ChurchResponsible[]
  meta: ApiMeta
}

export type ChurchParent = {
  name: string
  city: string
  address: string
  state: string
}

export interface ChurchTreeNodeData extends Record<string, unknown> {
  [key: string]: unknown
  label: string
  id: number
  name: string
  type: 'church' | 'child_church' | 'cell' | 'preaching_point' | 'mission_field' | string
  status: 'active' | 'development' | 'inactive' | 'closed' | string
  city: string | null
  address: string | null
  state: string | null
  email: string | null
  foundation_date: string | null
  color: string | null
  district_id: number | null
  parent_id: number | null
  responsible_id: number | null
  assistant_id: number | null
  logo_id: number | null
  total_members: number
  district?: {
    id: number
    name: string
  } | null
  responsible?: {
    id: number
    name: string
  } | null
  assistant?: {
    id: number
    name: string
  } | null
  logo?: {
    id: number
    path: string
  } | null
}

export interface ChurchFlowNode {
  id: string
  type: string
  data: ChurchTreeNodeData
  position: {
    x: number
    y: number
  }
  sourcePosition?: string
  targetPosition?: string
}

export interface ChurchFlowEdge {
  id: string
  source: string
  target: string
  animated?: boolean
  label?: string
}

export interface ChurchTreeHierarchyNode {
  id: number
  name: string
  type: string
  status: string
  city: string | null
  color: string | null
  total_members: number
  children: ChurchTreeHierarchyNode[]
}

export interface ChurchTreeResponse {
  data: {
    nodes: ChurchFlowNode[]
    edges: ChurchFlowEdge[]
    tree: ChurchTreeHierarchyNode[]
  }
}

export interface ChurchMetaData {
  facebook_url: string,
  instagram_url: string,
  tiktok_url: string,
  website_url: string,
  youtube_url: string,
  total_members: number,
  has_most_members: boolean,
}