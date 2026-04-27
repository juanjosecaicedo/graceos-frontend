"use client"

import type React from "react"

import { useAuth } from "@/context/auth-context"
import { useRouter } from "next/navigation"
import { useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Home, AlertTriangle } from "lucide-react"
import Link from "next/link"
import UnauthorizedAlert from "@/components/unauthorized-alert";
import { useTranslation } from "@/context/i18n-context"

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
    redirectTo: customRedirectTo,
  }: ProtectedRouteProps) {
  const { user, isLoading, hasAnyPermission, hasAllPermissions } = useAuth()
  const { locale, t } = useTranslation()
  const router = useRouter()

  const redirectTo = customRedirectTo || `/${locale}/login`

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
    const statusText = user.status === "pendiente"
      ? t('auth.protected_route.status_pending')
      : t('auth.protected_route.status_inactive')

    return (
      <div className="flex items-center justify-center min-h-screen p-4" suppressHydrationWarning>
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-yellow-100">
              <AlertTriangle className="h-6 w-6 text-yellow-600" />
            </div>
            <CardTitle>{t('auth.protected_route.pending_account_title')}</CardTitle>
            <CardDescription>{t('auth.protected_route.pending_account_description')}</CardDescription>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <p className="text-sm text-muted-foreground">
              {t('auth.protected_route.status_message', {
                name: `${user.firstName} ${user.lastName}`,
                status: statusText
              })}
            </p>
            <div className="flex justify-center space-x-2">
              <Button asChild variant="outline">
                <Link href={`/${locale}/login`}>
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  {t('auth.protected_route.back_to_login')}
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
          <UnauthorizedAlert>
            <div className="flex justify-center space-x-2">
              <Button asChild variant="outline">
                <Link href={`/${locale}/dashboard`}>
                  <Home className="mr-2 h-4 w-4" />
                  {t('auth.protected_route.go_to_dashboard')}
                </Link>
              </Button>
              <Button asChild>
                <Link href="javascript:history.back()">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  {t('auth.protected_route.go_back')}
                </Link>
              </Button>
            </div>
          </UnauthorizedAlert>
        </div>
      )
    }
  }

  return <>{children}</>
}