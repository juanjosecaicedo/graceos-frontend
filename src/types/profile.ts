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
  has_2fa_enabled?: boolean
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

export interface TwoFactorSetupResponse {
  message: string
  secret: string
  qr_code_url: string
  qr_code_svg: string
}

export interface TwoFactorConfirmResponse {
  message: string
  has_2fa_enabled: boolean
  recovery_codes: string[]
}

export interface TwoFactorDisableResponse {
  message: string
  has_2fa_enabled: boolean
}

export interface TwoFactorRecoveryCodesResponse {
  message: string
  recovery_codes: string[]
}

export interface ConfirmTwoFactorData {
  code: string
}

export interface DisableTwoFactorData {
  current_password: string
}

export interface RegenerateRecoveryCodesData {
  current_password: string
}
