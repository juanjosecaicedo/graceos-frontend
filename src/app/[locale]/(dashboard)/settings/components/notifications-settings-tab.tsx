"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import { Bell } from "lucide-react"
import { NotificationSettings } from "../schemas"

interface NotificationsSettingsTabProps {
  settings: NotificationSettings
  onChange: (settings: NotificationSettings) => void
  onSave: () => Promise<void>
}

export function NotificationsSettingsTab({ settings, onChange, onSave }: NotificationsSettingsTabProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Bell className="h-5 w-5" />
          <span>Configuración de Notificaciones</span>
        </CardTitle>
        <CardDescription>Personaliza cómo y cuándo recibir notificaciones</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Notificaciones por Email</Label>
              <p className="text-sm text-muted-foreground">
                Recibe notificaciones importantes por correo electrónico
              </p>
            </div>
            <Switch
              checked={settings.notifications_email_enabled}
              onCheckedChange={(checked) => onChange({ ...settings, notifications_email_enabled: checked })}
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Notificaciones SMS</Label>
              <p className="text-sm text-muted-foreground">Recibe mensajes de texto para eventos importantes</p>
            </div>
            <Switch
              checked={settings.notifications_sms_enabled}
              onCheckedChange={(checked) => onChange({ ...settings, notifications_sms_enabled: checked })}
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Notificaciones WhatsApp</Label>
              <p className="text-sm text-muted-foreground">
                Recibe notificaciones a través de WhatsApp
              </p>
            </div>
            <Switch
              checked={settings.notifications_whatsapp_enabled}
              onCheckedChange={(checked) => onChange({ ...settings, notifications_whatsapp_enabled: checked })}
            />
          </div>
        </div>

        <Button onClick={onSave}>Guardar Configuración</Button>
      </CardContent>
    </Card>
  )
}
