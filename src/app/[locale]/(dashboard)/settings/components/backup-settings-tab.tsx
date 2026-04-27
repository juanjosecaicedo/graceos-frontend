"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Database, Download } from "lucide-react"
import { ConfigValidation } from "./config-validation"

interface BackupSettingsTabProps {
  onBackup: () => Promise<void>
  onRestore: (event: React.ChangeEvent<HTMLInputElement>) => Promise<void>
  onInitializeDefaults: () => Promise<void>
  onClearCache: () => Promise<void>
}

export function BackupSettingsTab({ onBackup, onRestore, onInitializeDefaults, onClearCache }: BackupSettingsTabProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Database className="h-5 w-5" />
          <span>Respaldo y Recuperación</span>
        </CardTitle>
        <CardDescription>Gestiona los respaldos de datos del sistema</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Crear Respaldo</CardTitle>
              <CardDescription>Genera un respaldo completo de todas las configuraciones</CardDescription>
            </CardHeader>
            <CardContent>
              <Button onClick={onBackup} className="w-full">
                <Download className="mr-2 h-4 w-4" />
                Crear Respaldo de Configuraciones
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Restaurar Configuraciones</CardTitle>
              <CardDescription>Restaura configuraciones desde un archivo de respaldo</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Input type="file" accept=".json" onChange={onRestore} />
              <p className="text-sm text-muted-foreground">
                Selecciona un archivo de respaldo JSON para restaurar las configuraciones
              </p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Validación de Configuración</CardTitle>
            <CardDescription>Estado actual de la configuración del sistema</CardDescription>
          </CardHeader>
          <CardContent>
            <ConfigValidation />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Configuraciones Predefinidas</CardTitle>
            <CardDescription>Gestiona las configuraciones del sistema</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={onInitializeDefaults}>
                Restaurar Valores por Defecto
              </Button>
              <Button variant="outline" size="sm" onClick={onClearCache}>
                Limpiar Cache
              </Button>
            </div>
            <p className="text-sm text-muted-foreground">
              Gestiona la configuración del sistema y valores por defecto
            </p>
          </CardContent>
        </Card>
      </CardContent>
    </Card>
  )
}
