import type { Metadata } from "next";
import { __ } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { AlertTriangle, ArrowLeft, Home, Shield } from "lucide-react";
import Link from "next/link";


export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;

  return {
    title: await __("unauthorized.title", {}, locale),
  };
}

export default function AccessDeniedPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-red-50 to-orange-50 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
            <Shield className="h-8 w-8 text-red-600" />
          </div>
          <CardTitle className="text-2xl font-bold text-red-900">
            Acceso Denegado
          </CardTitle>
          <CardDescription className="text-red-700">
            No tienes permisos suficientes para acceder a esta página
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-lg bg-red-50 p-4 border border-red-200">
            <div className="flex items-start space-x-3">
              <AlertTriangle className="h-5 w-5 text-red-500 mt-0.5 shrink-0" />
              <div className="text-sm text-red-800">
                <p className="font-medium mb-1">¿Por qué veo este mensaje?</p>
                <ul className="list-disc list-inside space-y-1 text-red-700">
                  <li>Tu rol actual no incluye los permisos necesarios</li>
                  <li>La página requiere permisos específicos que no tienes</li>
                  <li>Tu cuenta puede estar pendiente de activación</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Button asChild className="w-full">
              <Link href="/dashboard">
                <Home className="mr-2 h-4 w-4" />
                Ir al Dashboard
              </Link>
            </Button>

            <Button variant="outline" asChild className="w-full">
              <Link href="javascript:history.back()">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Volver Atrás
              </Link>
            </Button>
          </div>

          <div className="text-center text-sm text-gray-600">
            <p>¿Necesitas acceso a esta página?</p>
            <p>
              Contacta a tu administrador para solicitar los permisos
              necesarios.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
