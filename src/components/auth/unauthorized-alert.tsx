"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ShieldOff } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ReactNode } from "react";
import { useTranslation } from "@/context/i18n-context";

// 1. Definición de la Interfaz de Props para claridad
interface UnauthorizedAlertProps {
  /** Principal alert title: "Acceso Denegado" */
  title?: string;
  /** Descripción detallada del motivo del acceso denegado. */
  description?: string;
  /** Lista de permisos que el usuario necesita para acceder. */
  requiredPermissions?: string[];
  /** Contenido opcional para la parte inferior de la alerta (botones, enlaces, etc.). */
  children?: ReactNode;
  /** Ícono a mostrar en la cabecera. Por defecto: <ShieldOff /> */
  icon?: ReactNode;
}

export default function UnauthorizedAlert({
  title,
  description,
  requiredPermissions = [],
  children, // Nuevo nombre para children
  icon = <ShieldOff className="h-6 w-6 text-red-600" />,
}: UnauthorizedAlertProps) {
  const { t } = useTranslation();

  const displayTitle = title || t("unauthorized.title");
  const displayDescription = description || t("unauthorized.description");

  return (
    <Card className="w-full max-w-md">
      <CardHeader className="text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
          {icon}
        </div>
        <CardTitle>{displayTitle}</CardTitle>
        <CardDescription>{displayDescription}</CardDescription>
      </CardHeader>
      <CardContent className="text-center space-y-4">
        {requiredPermissions.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">
              {t("unauthorized.required_permissions")}
            </p>
            <div className="flex flex-wrap gap-1 justify-center">
              {requiredPermissions.map((permission) => (
                <Badge key={permission} variant="outline" className="text-xs">
                  {permission}
                </Badge>
              ))}
            </div>
          </div>
        )}

        <p className="text-sm text-muted-foreground">
          {t("unauthorized.contact_admin")}
        </p>
        {children}
      </CardContent>
    </Card>
  );
}
