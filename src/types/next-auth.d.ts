import type { DefaultSession } from "next-auth"

declare module "next-auth" {
  interface Session {
    user: {
      id?: string
      user_id: number
      name: string
      role_id: number
      color: string
      request_new_password: boolean
      is_system: boolean
      is_active: boolean
      has_2fa_enabled?: boolean
      church_ids: number[]
      permissions: string[]
      phone: string | null
      access_token?: string
      role: {
        id: number
        name: string
        color: string
      }
    } & DefaultSession["user"]
  }

  interface User {
    user_id?: number
    name: string
    role_id?: number
    color?: string
    request_new_password?: boolean
    is_system?: boolean
    is_active?: boolean
    has_2fa_enabled?: boolean
    church_ids?: number[]
    permissions?: string[]
    phone?: string | null
    session_timeout_minutes?: number
    access_token?: string
    role?: {
      id: number
      name: string
      color: string
    }
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    user_id?: number
    name: string
    role_id?: number
    color?: string
    request_new_password?: boolean
    is_system?: boolean
    is_active?: boolean
    has_2fa_enabled?: boolean
    church_ids?: number[]
    permissions?: string[]
    phone?: string | null
    access_token?: string
    role?: {
      id: number
      name: string
      color: string
    }
  }
}
