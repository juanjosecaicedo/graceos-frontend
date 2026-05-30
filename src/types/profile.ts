export interface ProfileRole {
  id: number
  name: string
  guard_name: string
  created_at: string
  updated_at: string
}

export interface ProfileAttributes {
  name: string
  email: string
  phone: string | null
  avatar: string | null
  color: string
  is_active: boolean
  request_new_password: boolean
  password_changed_at: string | null
  password_expire_diff_in_days: number
  roles: ProfileRole[]
  created_at: string
  updated_at: string
}

export interface ProfileResource {
  id: string
  type: string
  attributes: ProfileAttributes
}

export interface ProfileResponse {
  data: ProfileResource
}

export interface ProfileSession {
  id: number
  device_name: string
  abilities: string[]
  last_used_at: string | null
  last_used_at_human: string | null
  expires_at: string
  is_current: boolean
  created_at: string
}

export interface SessionsResponse {
  message: string
  data: ProfileSession[]
}

export interface UpdateProfileData {
  name?: string
  email?: string
  phone?: string
  avatar?: string
  color?: string
}

export interface ChangePasswordData {
  current_password: string
  new_password: string
  new_password_confirmation: string
}
