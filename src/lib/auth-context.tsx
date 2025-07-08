"use client"

import React, { createContext, useContext, useState, useEffect } from "react"

// Tipos para el sistema de autenticación
interface User {
  id: string
  firstName: string
  lastName: string
  email: string
  roleId: string
  status: "active" | "inactive" | "pending"
  additionalPermissions: string[]
  avatar?: string
}

interface Role {
  id: string
  name: string
  permissions: string[]
  color: string
  isSystemRole: boolean
  priority: number
}

interface AuthContextType {
  user: User | null
  role: Role | null
  permissions: string[]
  isLoading: boolean
  hasPermission: (permission: string) => boolean
  hasAnyPermission: (permissions: string[]) => boolean
  hasAllPermissions: (permissions: string[]) => boolean
  canAccessPage: (page: string) => boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

// Datos mock de roles
const mockRoles: Role[] = [
  {
    id: "admin",
    name: "Administrador",
    permissions: ["*"], // Todos los permisos
    color: "#ef4444",
    isSystemRole: true,
    priority: 10,
  },
  {
    id: "pastor",
    name: "Pastor",
    permissions: [
      "dashboard.read",
      "members.read",
      "members.write",
      "events.read",
      "events.write",
      "posts.read",
      "posts.write",
      "conferences.read",
      "conferences.write",
      "spiritual-tracking.read",
      "spiritual-tracking.write",
      "pastoral-agenda.read",
      "pastoral-agenda.write",
      "teams.read",
      "news.read",
      "news.write",
    ],
    color: "#3b82f6",
    isSystemRole: true,
    priority: 9,
  },
  {
    id: "worship-leader",
    name: "Líder de Alabanza",
    permissions: [
      "dashboard.read",
      "events.read",
      "events.write",
      "teams.read",
      "teams.write",
      "members.read",
      "library.read",
    ],
    color: "#10b981",
    isSystemRole: false,
    priority: 7,
  },
  {
    id: "member",
    name: "Miembro",
    permissions: ["dashboard.read", "events.read", "news.read", "posts.read", "library.read"],
    color: "#6b7280",
    isSystemRole: true,
    priority: 3,
  },
  {
    id: "visitor",
    name: "Visitante",
    permissions: ["dashboard.read", "events.read", "news.read"],
    color: "#9ca3af",
    isSystemRole: true,
    priority: 1,
  },
]

// Mapeo de páginas a permisos requeridos
const pagePermissions: Record<string, string[]> = {
  "/dashboard": ["dashboard.read"],
  "/users": ["users.read"],
  "/members": ["members.read"],
  "/teams": ["teams.read"],
  "/events": ["events.read"],
  "/finances": ["finances.read"],
  "/news": ["news.read"],
  "/posts": ["posts.read"],
  "/conferences": ["conferences.read"],
  "/library": ["library.read"],
  "/attendance": ["attendance.read"],
  "/notifications": ["notifications.read"],
  "/volunteering": ["volunteering.read"],
  "/pastoral-agenda": ["pastoral-agenda.read"],
  "/spiritual-tracking": ["spiritual-tracking.read"],
  "/roles": ["roles.read"],
  "/settings": ["settings.read"],
  "/profile": [], // Accesible para todos los usuarios autenticados
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Cargar usuario actual al inicializar
  useEffect(() => {
    const loadUser = async () => {
      try {
        const response = await fetch("/api/auth/me")
        if (response.ok) {
          const data = await response.json()
          setUser({
            id: data.user.id,
            firstName: data.user.firstName || "",
            lastName: data.user.lastName || "",
            email: data.user.email,
            roleId: data.user.roleId,
            status: data.user.status,
            additionalPermissions: data.user.permissions || [],
          })
        }
      } catch (error) {
        console.error("Error loading user:", error)
      } finally {
        setIsLoading(false)
      }
    }

    loadUser()
  }, [])

  // Obtener el rol del usuario
  const role = user ? mockRoles.find((r) => r.id === user.roleId) || null : null

  // Calcular todos los permisos del usuario (rol + adicionales)
  const permissions = React.useMemo(() => {
    if (!user || !role) return []

    // Si es admin, tiene todos los permisos
    if (role.permissions.includes("*")) {
      return ["*"]
    }

    // Combinar permisos del rol con permisos adicionales
    return [...new Set([...role.permissions, ...user.additionalPermissions])]
  }, [user, role])

  // Verificar si el usuario tiene un permiso específico
  const hasPermission = (permission: string): boolean => {
    if (!user || user.status !== "active") return false
    if (permissions.includes("*")) return true
    return permissions.includes(permission)
  }

  // Verificar si el usuario tiene al menos uno de los permisos
  const hasAnyPermission = (requiredPermissions: string[]): boolean => {
    if (!user || user.status !== "active") return false
    if (permissions.includes("*")) return true
    return requiredPermissions.some((permission) => permissions.includes(permission))
  }

  // Verificar si el usuario tiene todos los permisos
  const hasAllPermissions = (requiredPermissions: string[]): boolean => {
    if (!user || user.status !== "active") return false
    if (permissions.includes("*")) return true
    return requiredPermissions.every((permission) => permissions.includes(permission))
  }

  // Verificar si el usuario puede acceder a una página
  const canAccessPage = (page: string): boolean => {
    if (!user || user.status !== "active") return false

    const requiredPermissions = pagePermissions[page]
    if (!requiredPermissions) return false
    if (requiredPermissions.length === 0) return true // Página pública para usuarios autenticados

    return hasAnyPermission(requiredPermissions)
  }

  // Función de login usando la API
  const login = async (email: string, password: string): Promise<void> => {
    setIsLoading(true)
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || "Error de autenticación")
      }

      const data = await response.json()

      // Actualizar el estado del usuario inmediatamente
      const newUser = {
        id: data.user.id,
        firstName: data.user.firstName,
        lastName: data.user.lastName,
        email: data.user.email,
        roleId: data.user.roleId,
        status: data.user.status,
        additionalPermissions: [],
      }

      setUser(newUser)

      // Pequeña pausa para asegurar que el estado se actualice
      await new Promise((resolve) => setTimeout(resolve, 100))
    } catch (error) {
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  // Función de logout usando la API
  const logout = async (): Promise<void> => {
    try {
      await fetch("/api/auth/logout", { method: "POST" })
      setUser(null)
    } catch (error) {
      console.error("Error during logout:", error)
      // Limpiar estado local incluso si la API falla
      setUser(null)
    }
  }

  const value: AuthContextType = {
    user,
    role,
    permissions,
    isLoading,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    canAccessPage,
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
