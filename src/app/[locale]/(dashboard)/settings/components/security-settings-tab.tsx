"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import { Shield } from "lucide-react"
import { SecuritySettings } from "../schemas"

interface SecuritySettingsTabProps {
  settings: SecuritySettings
  onChange: (settings: SecuritySettings) => void
  onSave: () => void
}

export function SecuritySettingsTab({ settings, onChange, onSave }: SecuritySettingsTabProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Shield className="h-5 w-5" />
          <span>Configuración de Seguridad</span>
        </CardTitle>
        <CardDescription>Configura las opciones de seguridad del sistema</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Autenticación de Dos Factores</Label>
              <p className="text-sm text-muted-foreground">Añade una capa extra de seguridad a tu cuenta</p>
            </div>
            <Switch
              checked={settings.twoFactorAuth}
              onCheckedChange={(checked) => onChange({ ...settings, twoFactorAuth: checked })}
            />
          </div>

          <Separator />

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="sessionTimeout">Tiempo de Sesión (minutos)</Label>
              <Input
                id="sessionTimeout"
                type="number"
                value={settings.sessionTimeout}
                onChange={(e) => onChange({ ...settings, sessionTimeout: Number.parseInt(e.target.value) })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="passwordExpiry">Expiración de Contraseña (días)</Label>
              <Input
                id="passwordExpiry"
                type="number"
                value={settings.passwordExpiry}
                onChange={(e) => onChange({ ...settings, passwordExpiry: Number.parseInt(e.target.value) })}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="loginAttempts">Intentos de Login Permitidos</Label>
            <Input
              id="loginAttempts"
              type="number"
              value={settings.loginAttempts}
              onChange={(e) => onChange({ ...settings, loginAttempts: Number.parseInt(e.target.value) })}
              className="w-32"
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Registro de Auditoría</Label>
              <p className="text-sm text-muted-foreground">
                Mantener un registro de todas las actividades del sistema
              </p>
            </div>
            <Switch
              checked={settings.auditLog}
              onCheckedChange={(checked) => onChange({ ...settings, auditLog: checked })}
            />
          </div>
        </div>

        <Button onClick={onSave}>Guardar Configuración</Button>
      </CardContent>
    </Card>
  )
}
