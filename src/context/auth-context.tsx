"use client"

import React, {createContext, useContext, useState, useEffect} from "react"

// CAMBIO: La interfaz 'Role' ha sido eliminada.
// La interfaz 'User' ahora usa tipos numéricos para los IDs y se alinea con la API.
interface User {
  id: number
  firstName: string
  lastName: string
  email: string
  roleId: number
  status: "activo" | "inactivo" | "pendiente"
  color: string
  role: {
    id: number
    name: string
    color: string
  }
  churchId: number | null
  isGlobal: boolean
  phone: string,
  additionalPermissions: string[]
  avatar?: string
}

// CAMBIO: El objeto 'role' se ha eliminado del contexto, ya que no tenemos
// una fuente de datos para los detalles del rol (como el nombre o el color).
interface AuthContextType {
  user: User | null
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

// CAMBIO: El array 'mockRoles' ha sido eliminado.

// CAMBIO: Mapeo de páginas actualizado con el formato de permisos de la API real.
const pagePermissions: Record<string, string[]> = {
  "/dashboard": ["view_dashboard"],
  "/users": ["view_users"],
  "/members": ["view_members"],
  "/teams": ["view_teams"],
  "/events": ["view_events"],
  "/finances": ["view_finances"],
  "/news": ["view_news"],
  "/posts": ["view_posts"],
  "/conferences": ["view_conferences"],
  "/library": ["view_library"],
  "/attendance": ["view_attendance"],
  "/notifications": ["view_notifications"],
  "/volunteering": ["view_volunteering"],
  "/pastoral-agenda": ["view_pastoral_agenda"],
  "/spiritual-tracking": ["view_spiritual_tracking"],
  "/roles": ["view_roles"],
  "/settings": ["view_settings"],
  "/profile": [], // Accesible para todos los usuarios autenticados
}

export function AuthProvider({children}: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Cargar usuario actual al inicializar
  useEffect(() => {
    const loadUser = async () => {
      try {
        const response = await fetch("/api/auth/me")
        if (response.ok) {
          const data = await response.json()
          const loggedInUser = data.user

          if (!loggedInUser) {
            throw new Error("La respuesta de la API de login no contiene datos del usuario.")
          }
          // CAMBIO: Se mapean los datos directamente desde la respuesta de la API.
          // No hay anidamiento 'data.user'.
          setUser({
            id: loggedInUser.id,
            firstName: loggedInUser.firstName,
            lastName: loggedInUser.lastName,
            email: loggedInUser.email,
            roleId: loggedInUser.roleId,
            status: loggedInUser.status,
            color: loggedInUser.color,
            role: loggedInUser.role,
            churchId: loggedInUser.churchId,
            isGlobal: loggedInUser.isGlobal,
            phone: loggedInUser.phone,
            // NOTA IMPORTANTE: Tu API de login debe devolver los permisos.
            // Estoy asumiendo que los añadirás al objeto `user` como `permissions`.
            additionalPermissions: loggedInUser.permissions || [],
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


  const permissions = React.useMemo(() => {
    if (!user) return []
    return user.additionalPermissions
  }, [user])


  const hasPermission = (permission: string): boolean => {
    if (!user || user.status !== "activo") return false
    return permissions.includes(permission)
  }

  const hasAnyPermission = (requiredPermissions: string[]): boolean => {
    if (!user || user.status !== "activo") return false
    return requiredPermissions.some((p) => permissions.includes(p))
  }

  const hasAllPermissions = (requiredPermissions: string[]): boolean => {
    if (!user || user.status !== "activo") return false
    return requiredPermissions.every((p) => permissions.includes(p))
  }

  const canAccessPage = (page: string): boolean => {
    if (!user || user.status !== "activo") return false

    const requiredPermissions = pagePermissions[page]
    if (requiredPermissions === undefined) return false // Página no definida, denegar por seguridad
    if (requiredPermissions.length === 0) return true // Página pública para usuarios autenticados

    return hasAnyPermission(requiredPermissions)
  }

  const login = async (email: string, password: string): Promise<void> => {
    setIsLoading(true)
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({email, password}),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || "Error de autenticación")
      }

      const data = await response.json()

      setUser({
        id: data.id,
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        roleId: data.roleId,
        status: data.status,
        color: data.color,
        role: data.role,
        churchId: data.churchId,
        isGlobal: data.isGlobal,
        phone: data.phone,
        additionalPermissions: data.additionalPermissions || [],
      })
    } catch (error) {
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  const logout = async (): Promise<void> => {
    try {
      await fetch("/api/auth/logout", {method: "POST"})
    } catch (error) {
      console.error("Error during logout:", error)
    } finally {
      setUser(null)
    }
  }

  const value: AuthContextType = {
    user,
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