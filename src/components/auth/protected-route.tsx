"use client"

import type React from "react"

import {useAuth} from "@/context/auth-context"
import {useRouter} from "next/navigation"
import {useEffect} from "react"
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from "@/components/ui/card"
import {Button} from "@/components/ui/button"
import {Badge} from "@/components/ui/badge"
import {Shield, ArrowLeft, Home, AlertTriangle} from "lucide-react"
import Link from "next/link"

interface ProtectedRouteProps {
  children: React.ReactNode
  requiredPermissions?: string[]
  requireAll?: boolean
  redirectTo?: string
}

export function ProtectedRoute(
  {
    children,
    requiredPermissions = [],
    requireAll = false,
    redirectTo = "/login",
  }: ProtectedRouteProps) {
  // CAMBIO: Se ha eliminado `role` de la desestructuración porque ya no existe en el contexto.
  const {user, isLoading, hasAnyPermission, hasAllPermissions} = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!isLoading && !user) {
      router.push(redirectTo)
    }
  }, [user, isLoading, router, redirectTo])

  // Mostrar loading mientras se verifica la autenticación
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen" suppressHydrationWarning>
        <span className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></span>
      </div>
    )
  }

  // Si no hay usuario, no mostrar nada (se redirigirá)
  if (!user) {
    return null
  }

  // Verificar estado del usuario
  if (user.status !== "activo") {
    return (
      <div className="flex items-center justify-center min-h-screen p-4" suppressHydrationWarning>
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-yellow-100">
              <AlertTriangle className="h-6 w-6 text-yellow-600"/>
            </div>
            <CardTitle>Cuenta Pendiente</CardTitle>
            <CardDescription>Tu cuenta está pendiente de activación</CardDescription>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <p className="text-sm text-muted-foreground">
              Tu cuenta como{" "}
              <strong>
                {user.firstName} {user.lastName}
              </strong>{" "}
              está
              {user.status === "pendiente" ? " pendiente de activación" : " inactiva"}. Contacta al administrador para
              activar tu cuenta.
            </p>
            <div className="flex justify-center space-x-2">
              <Button asChild variant="outline">
                <Link href="/login">
                  <ArrowLeft className="mr-2 h-4 w-4"/>
                  Volver al Login
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Verificar permisos si se especificaron
  if (requiredPermissions.length > 0) {
    const hasAccess = requireAll ? hasAllPermissions(requiredPermissions) : hasAnyPermission(requiredPermissions)
    if (!hasAccess) {
      return (
        <div className="flex items-center justify-center min-h-screen p-4" suppressHydrationWarning>
          <Card className="w-full max-w-md">
            <CardHeader className="text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
                <Shield className="h-6 w-6 text-red-600"/>
              </div>
              <CardTitle>Acceso Denegado</CardTitle>
              <CardDescription>No tienes permisos para acceder a esta página</CardDescription>
            </CardHeader>
            <CardContent className="text-center space-y-4">
              <div className="space-y-2">
                {/* CAMBIO: Se eliminó la línea que mostraba el nombre del rol, ya que no tenemos esa información aquí. */}
                <p className="text-sm text-muted-foreground">Permisos requeridos:</p>
                <div className="flex flex-wrap gap-1 justify-center">
                  {requiredPermissions.map((permission) => (
                    <Badge key={permission} variant="outline" className="text-xs">
                      {permission}
                    </Badge>
                  ))}
                </div>
              </div>
              <p className="text-sm text-muted-foreground">
                Contacta al administrador si necesitas acceso a esta funcionalidad.
              </p>
              <div className="flex justify-center space-x-2">
                <Button asChild variant="outline">
                  <Link href="/dashboard">
                    <Home className="mr-2 h-4 w-4"/>
                    Ir al Dashboard
                  </Link>
                </Button>
                <Button asChild>
                  <Link href="javascript:history.back()">
                    <ArrowLeft className="mr-2 h-4 w-4"/>
                    Volver
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )
    }
  }

  return <>{children}</>
}