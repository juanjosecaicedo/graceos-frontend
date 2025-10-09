import {Card, CardContent, CardDescription, CardHeader, CardTitle} from "@/components/ui/card";
import {ShieldOff} from "lucide-react"; // Importamos ShieldOff como alternativa
import {Badge} from "@/components/ui/badge";
import {ReactNode} from "react";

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

export default function UnauthorizedAlert(
  {
    title = 'Acceso Denegado',
    description = 'No tienes permisos para realizar esta acción o acceder a esta página.',
    requiredPermissions = [],
    children, // Nuevo nombre para children
    icon = <ShieldOff className="h-6 w-6 text-red-600"/>
  }: UnauthorizedAlertProps) {
  return (
    <Card className="w-full max-w-md">
      <CardHeader className="text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
          {icon}
        </div>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="text-center space-y-4">
        {requiredPermissions.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">Permisos requeridos:</p>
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
          Contacta al administrador del sistema si crees que esto es un error.
        </p>
        {children}
      </CardContent>
    </Card>
  )
}