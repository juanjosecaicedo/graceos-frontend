import {BaseApi} from './baseApi'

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
  firstName: string
  lastName: string
  email: string
  roleId: number
  status: 'activo' | 'inactivo' | 'pendiente'
  color: string
  role: RoleInfo
  churchId: number | null
  isGlobal: boolean
  phone: string
  permissions?: string[]
  additionalPermissions?: string[]
  avatar?: string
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
