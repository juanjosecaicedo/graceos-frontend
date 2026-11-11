"use client"

import type React from "react"

import { useAuth } from "@/context/auth-context"

interface PermissionGuardProps {
  children: React.ReactNode
  permissions: string[]
  requireAll?: boolean
  allowSystem?: boolean
  fallback?: React.ReactNode
}

export function PermissionGuard({
  children,
  permissions,
  requireAll = false,
  allowSystem = false,
  fallback = null,
}: PermissionGuardProps) {
  const { user, hasAnyPermission, hasAllPermissions } = useAuth()

  // Si no hay permisos requeridos, mostrar el contenido
  if (!permissions || permissions.length === 0) {
    return <>{children}</>
  }

  if (allowSystem && user?.is_system) {
    return <>{children}</>
  }

  // Verificar permisos según el modo
  const hasAccess = requireAll ? hasAllPermissions(permissions) : hasAnyPermission(permissions)

  if (!hasAccess) {
    return <>{fallback}</>
  }

  return <>{children}</>
}

// Hook personalizado para verificar permisos en componentes
export function usePermissions() {
  const { user, hasPermission, hasAnyPermission, hasAllPermissions } = useAuth()

  return {
    isSystem: Boolean(user?.is_system),
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
  }
}
