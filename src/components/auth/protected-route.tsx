"use client";

import type React from "react";

import { useAuth } from "@/context/auth-context";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Home, AlertTriangle } from "lucide-react";
import Link from "next/link";
import UnauthorizedAlert from "@/components/auth/unauthorized-alert";
import { useTranslation } from "@/context/i18n-context";

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredPermissions?: string[];
  requireAll?: boolean;
  redirectTo?: string;
}

export function ProtectedRoute({
  children,
  requiredPermissions = [],
  requireAll = false,
  redirectTo: customRedirectTo,
}: ProtectedRouteProps) {
  const { user, isLoading, hasAnyPermission, hasAllPermissions } = useAuth();
  const { locale, t } = useTranslation();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !user) {
      const currentPath =
        typeof window !== "undefined"
          ? `${window.location.pathname}${window.location.search}`
          : "";
      const isAuthPage =
        currentPath.includes("/login") ||
        currentPath.includes("/forgot-password") ||
        currentPath.includes("/reset-password") ||
        currentPath.includes("/validate-code");

      const defaultLogin =
        currentPath && !isAuthPage
          ? `/${locale}/login?callbackUrl=${encodeURIComponent(currentPath)}`
          : `/${locale}/login`;

      router.push(customRedirectTo || defaultLogin);
    } else if (!isLoading && user?.request_new_password) {
      router.push(`/${locale}/change-password`);
    }
  }, [user, isLoading, router, customRedirectTo, locale]);

  // Mostrar loading mientras se verifica la autenticación
  if (isLoading) {
    return (
      <div
        className="flex items-center justify-center min-h-screen"
        suppressHydrationWarning
      >
        <span className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></span>
      </div>
    );
  }

  // Si no hay usuario o debe cambiar contraseña, no mostrar nada (se redirigirá)
  if (!user || user.request_new_password) {
    return null;
  }

  // Verificar estado del usuario
  if (!user.is_active) {
    const statusText = t("auth.protected_route.status_inactive");

    return (
      <div
        className="flex items-center justify-center min-h-screen p-4"
        suppressHydrationWarning
      >
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-yellow-100">
              <AlertTriangle className="h-6 w-6 text-yellow-600" />
            </div>
            <CardTitle>
              {t("auth.protected_route.inactive_account_title")}
            </CardTitle>
            <CardDescription>
              {t("auth.protected_route.inactive_account_description")}
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <p className="text-sm text-muted-foreground">
              {t("auth.protected_route.status_message", {
                name: `${user.name}`,
                status: statusText,
              })}
            </p>
            <div className="flex justify-center space-x-2">
              <Button asChild variant="outline">
                <Link href={`/${locale}/login`}>
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  {t("auth.protected_route.back_to_login")}
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Verificar permisos si se especificaron
  if (requiredPermissions.length > 0) {
    const hasAccess = requireAll
      ? hasAllPermissions(requiredPermissions)
      : hasAnyPermission(requiredPermissions);
    if (!hasAccess) {
      return (
        <div
          className="flex items-center justify-center min-h-screen p-4"
          suppressHydrationWarning
        >
          <UnauthorizedAlert>
            <div className="flex justify-center space-x-2">
              <Button asChild variant="outline">
                <Link href={`/${locale}/dashboard`}>
                  <Home className="mr-2 h-4 w-4" />
                  {t("auth.protected_route.go_to_dashboard")}
                </Link>
              </Button>
              <Button asChild>
                <Link href="javascript:history.back()">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  {t("auth.protected_route.go_back")}
                </Link>
              </Button>
            </div>
          </UnauthorizedAlert>
        </div>
      );
    }
  }

  return <>{children}</>;
}
