import type { DefaultSession } from "next-auth"

declare module "next-auth" {
  interface Session {
    user: {
      userId: number
      firstName: string | null
      lastName: string | null
      status: string
      roleId: number
      color: string
      requestNewPassword: boolean
      isGlobal: boolean
      churchIds: number[]
      permissions: string[]
      phone: string | null
      role: {
        id: number
        name: string
        color: string
      }
    } & DefaultSession["user"]
  }

  interface User {
    userId?: number
    firstName?: string | null
    lastName?: string | null
    status?: string
    roleId?: number
    color?: string
    requestNewPassword?: boolean
    isGlobal?: boolean
    churchIds?: number[]
    permissions?: string[]
    phone?: string | null
    sessionTimeoutMinutes?: number
    role?: {
      id: number
      name: string
      color: string
    }
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    userId?: number
    firstName?: string | null
    lastName?: string | null
    status?: string
    roleId?: number
    color?: string
    requestNewPassword?: boolean
    isGlobal?: boolean
    churchIds?: number[]
    permissions?: string[]
    phone?: string | null
    role?: {
      id: number
      name: string
      color: string
    }
  }
}
