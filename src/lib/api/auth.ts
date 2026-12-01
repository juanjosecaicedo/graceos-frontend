import { BaseApi } from './baseApi'

export interface LoginPayload {
  email: string
  password: string
}

export interface RoleInfo {
  id: number
  name: string
  color: string
}

export interface AuthUser {
  id: number
  name: string
  email: string
  role_id: number
  color: string
  role: RoleInfo
  is_system: boolean
  is_active: boolean
  has_2fa_enabled?: boolean
  phone: string
  permissions?: string[]
  additional_permissions?: string[]
  avatar?: string | null
  request_new_password?: boolean
}

class AuthApi extends BaseApi {
  me() {
    return this.request<{ user: AuthUser | null }>(`/auth/me`, {
      method: 'GET',
    })
  }

  async login(payload: LoginPayload) {
    const res = await this.request<AuthUser>(`/auth/login`, {
      method: 'POST',
      body: JSON.stringify(payload),
    })
    return res
  }

  async logout() {
    await this.request<void>(`/auth/logout`, {
      method: 'POST',
    })
  }
}

export const authApi = new AuthApi('/api')
