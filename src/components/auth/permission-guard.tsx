"use client"

import type React from "react"

import { useAuth } from "@/context/auth-context"

interface PermissionGuardProps {
  children: React.ReactNode
  permissions: string[]
  requireAll?: boolean
  fallback?: React.ReactNode
}

export function PermissionGuard({ children, permissions, requireAll = false, fallback = null }: PermissionGuardProps) {
  const { hasPermission, hasAnyPermission, hasAllPermissions } = useAuth()

  // Si no hay permisos requeridos, mostrar el contenido
  if (!permissions || permissions.length === 0) {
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
  const { hasPermission, hasAnyPermission, hasAllPermissions } = useAuth()

  return {
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
  }
}
