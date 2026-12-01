"use client"

import React, { createContext, useContext } from "react"
import { signIn, signOut } from "next-auth/react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { authApi, type AuthUser } from "@/lib/api/auth"
import { authKeys } from "@/lib/cache/auth-keys"

interface User extends AuthUser {
  additional_permissions: string[]
}

interface AuthContextType {
  user: User | null
  permissions: string[]
  isLoading: boolean
  hasPermission: (permission: string) => boolean
  hasAnyPermission: (permissions: string[]) => boolean
  hasAllPermissions: (permissions: string[]) => boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: authKeys.me(),
    queryFn: () => authApi.me(),
    staleTime: 1000 * 60 * 5,
  })

  const user: User | null = React.useMemo(() => {
    const u = data?.user ?? null
    if (!u) return null
    return {
      ...u,
      additional_permissions: u.additional_permissions || u.permissions || [],
    }
  }, [data])

  const permissions = React.useMemo(() => {
    if (!user) return []
    return user.permissions || []
  }, [user])

  const hasPermission = (permission: string): boolean => {
    if (!user || !user.is_active) return false
    //if (user.is_system) return true
    return permissions.includes(permission)
  }

  const hasAnyPermission = (requiredPermissions: string[]): boolean => {
    if (!user || !user.is_active) return false
    //if (user.is_system) return true
    return requiredPermissions.some((p) => permissions.includes(p))
  }

  const hasAllPermissions = (requiredPermissions: string[]): boolean => {
    if (!user || !user.is_active) return false
    //if (user.is_system) return true
    return requiredPermissions.every((p) => permissions.includes(p))
  }

  const loginMutation = useMutation({
    mutationFn: async ({ email, password }: { email: string; password: string }) => {
      const result = await signIn("credentials", { email, password, redirect: false })
      if (!result?.ok) throw new Error(result?.error || "Credenciales inválidas")
      return authApi.me()
    },
    onSuccess: (data) => {
      queryClient.setQueryData(authKeys.me(), data)
    },
  })

  const logoutMutation = useMutation({
    mutationFn: () => signOut({ redirect: false }),
    onSuccess: async () => {
      queryClient.setQueryData(authKeys.me(), { user: null })
      await queryClient.invalidateQueries({ queryKey: authKeys.me() })
    },
  })

  const login = async (email: string, password: string) => {
    await loginMutation.mutateAsync({ email, password })
  }

  const logout = async () => {
    await logoutMutation.mutateAsync()
  }

  const value: AuthContextType = {
    user,
    permissions,
    isLoading,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    login,
    logout,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
