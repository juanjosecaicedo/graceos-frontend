import type { ApiCollection, ApiResource } from "@/types/Api"

export interface UserRole {
  id: number
  name: string
  guard_name: string
  created_at: string
  updated_at: string
}

export interface UserAttributes {
  name: string
  email: string
  phone: string | null
  avatar: string | null
  color: string
  request_new_password: boolean
  is_system: boolean
  roles: UserRole[]
  permissions: string[]
  user_churches: UserChurch[]
  created_at: string
  updated_at: string
}

export type UserResource = ApiResource<UserAttributes>
export type UsersCollection = ApiCollection<UserAttributes>

export interface Filters {
  page?: number
  per_page?: number
  search?: string
  status?: string
  "fields[users]"?: string[]
  "fields[user_churches]"?: string[]
}

export interface CreateUserData {
  name: string
  email: string
  password: string
  password_confirmation: string
  phone?: string
  avatar?: string
  color?: string
  request_new_password?: boolean
  is_system?: boolean
}

export interface UpdateUserData {
  id: number | string
  name?: string
  email?: string
  password?: string
  password_confirmation?: string
  phone?: string
  avatar?: string
  color?: string
  request_new_password?: boolean
  is_system?: boolean
  roles?: string[]
  user_churches: [UserChurch]
}

export interface UserChurch {
  id: number
  user_id: number
  church_id: number
  church: ChurchResource
  created_at: string
  updated_at: string
}

export interface UserChurchesCollection {
  data: UserChurch[]
  page: number
  per_page: number
  total: number
}

export interface ChurchAttributes {
  id: number
  name: string
  created_at: string
  updated_at: string
}

export type ChurchResource = ApiResource<ChurchAttributes>