import type { ApiCollection, ApiResource } from "@/types/Api"

export interface UserRole {
  id: number
  name: string
  guard_name: string
  created_at: string
  updated_at: string
}

export interface UserAttributes {
  id: number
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
  is_active: boolean
  created_at: string
  updated_at: string
}

export type UserResource = ApiResource<UserAttributes>
export type UsersCollection = ApiCollection<UserAttributes, {
  active_users: number
  inactive_users: number
  roles: number
  roles_assign: number
}>

export interface Filters {
  page?: number
  per_page?: number
  search?: string
  is_active?: string
  role_id?: string
  roles?: string[] | string
  "fields[users]"?: string[]
  "fields[user_churches]"?: string[]
  [key: string]: unknown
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
  roles?: string[]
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
  user_churches?: UserChurch[]
}

export interface UserChurch {
  attributes: {
    id: number
    user_id: number
    church_id: number
    church: {
      data: {


        attributes: {
          id: string,
          name: string
        }


      }

    }
    created_at: string
    updated_at: string
  }
}


export type ChurchResource = {
  attributes: {
    church: {
      data: {
        attributes: {
          id: string,
          name: string
        }
      }
    }
  }
}