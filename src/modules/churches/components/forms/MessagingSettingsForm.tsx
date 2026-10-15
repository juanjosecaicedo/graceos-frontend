"use client"

import { useFormContext, type Control, type Path, Controller } from "react-hook-form"
import { Field, FieldContent, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { type ChurchConfigFormValues } from "@/modules/churches/validations/churcheValidation"
import { Cake, CalendarClock, UserPlus, Sparkles, Megaphone, Newspaper, type LucideIcon } from "lucide-react"

interface MessagingSettingConfig {
  name: keyof ChurchConfigFormValues["messaging"]
  label: string
  description: string
  icon: LucideIcon
}

const MESSAGING_SETTINGS: MessagingSettingConfig[] = [
  {
    name: "enable_birthday_messages",
    label: "Mensajes de cumpleaños",
    description: "Envía felicitaciones automáticas a los miembros en la fecha de su cumpleaños.",
    icon: Cake,
  },
  {
    name: "enable_service_reminders",
    label: "Recordatorios de servicio",
    description: "Notifica con anticipación los horarios de cultos y servicios a la congregación.",
    icon: CalendarClock,
  },
  {
    name: "enable_public_registration_members",
    label: "Registro público de miembros",
    description: "Permite que nuevos asistentes se registren libremente desde la app o sitio web.",
    icon: UserPlus,
  },
  {
    name: "enable_welcome_message_new_members",
    label: "Mensaje de bienvenida",
    description: "Envía un mensaje de bienvenida en cuanto se confirma el registro de un nuevo miembro.",
    icon: Sparkles,
  },
  {
    name: "enable_event_notifications",
    label: "Notificaciones de eventos",
    description: "Envía alertas a la congregación al publicar o modificar eventos comunitarios.",
    icon: Megaphone,
  },
  {
    name: "enable_news_notifications",
    label: "Notificaciones de noticias",
    description: "Notifica a los miembros sobre avisos parroquiales y boletines informativos.",
    icon: Newspaper,
  },
]

function SettingSwitchCard({
  control,
  setting,
}: {
  control: Control<ChurchConfigFormValues>
  setting: MessagingSettingConfig
}) {
  const Icon = setting.icon

  return (
    <Controller
      control={control}
      name={`messaging.${setting.name}` as Path<ChurchConfigFormValues>}
      render={({ field, fieldState }) => (
        <Field
          orientation="horizontal"
          data-invalid={fieldState.invalid}
          className="items-start justify-between gap-4 rounded-xl border border-border bg-card p-4 transition-all hover:border-primary/30 hover:shadow-xs"
        >
          <div className="flex gap-3.5 items-start">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Icon className="size-5" />
            </div>
            <FieldContent className="space-y-1">
              <div className="flex items-center gap-2">
                <FieldLabel htmlFor={field.name} className="text-sm font-semibold cursor-pointer text-foreground">
                  {setting.label}
                </FieldLabel>
                <Badge variant={field.value ? "default" : "outline"} className="text-[10px] px-1.5 py-0 font-medium">
                  {field.value ? "Activo" : "Inactivo"}
                </Badge>
              </div>
              <FieldDescription className="text-xs text-muted-foreground leading-normal">
                {setting.description}
              </FieldDescription>
            </FieldContent>
          </div>
          <Switch
            id={field.name}
            checked={!!field.value}
            onCheckedChange={(val) => field.onChange(!!val)}
            aria-invalid={fieldState.invalid}
            aria-label={setting.label}
            className="mt-0.5 shrink-0"
          />
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  )
}

export default function MessagingSettingsForm() {
  const form = useFormContext<ChurchConfigFormValues>()

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
      {MESSAGING_SETTINGS.map((setting) => (
        <SettingSwitchCard key={setting.name} control={form.control} setting={setting} />
      ))}
    </div>
  )
}
