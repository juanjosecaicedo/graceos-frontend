"use client"

import { useFormContext, type Control, type Path } from "react-hook-form"
import { FormField, FormItem, FormLabel, FormControl, FormMessage, FormDescription } from "@/components/ui/form"
import { Checkbox } from "@/components/ui/checkbox"
import { type ChurchConfigFormValues } from "@/modules/churches/validations/churcheValidation"

function BoolField({ control, name, label, description }: { control: Control<ChurchConfigFormValues>; name: keyof ChurchConfigFormValues["messaging"]; label: string; description?: string }) {
  return (
    <FormField
      control={control}
      name={`messaging.${name}` as Path<ChurchConfigFormValues>}
      render={({ field }) => (
        <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
          <FormControl>
            <Checkbox checked={!!field.value} onCheckedChange={(v) => field.onChange(!!v)} />
          </FormControl>
          <div className="space-y-1 leading-none">
            <FormLabel>{label}</FormLabel>
            {description && <FormDescription>{description}</FormDescription>}
            <FormMessage />
          </div>
        </FormItem>
      )}
    />
  )
}

export default function MessagingSettingsForm() {
  const form = useFormContext<ChurchConfigFormValues>()

  return (
    <div className="space-y-3 w-full">
      <BoolField control={form.control} name="enable_birthday_messages" label="Enviar mensajes de cumpleaños" />
      <BoolField control={form.control} name="enable_service_reminders" label="Recordatorios de servicio" />
      <BoolField control={form.control} name="enable_public_registration_members" label="Registro público de nuevos miembros" />
      <BoolField control={form.control} name="enable_welcome_message_new_members" label="Mensaje de bienvenida al nuevo miembro" />
      <BoolField control={form.control} name="enable_event_notifications" label="Notificaciones de eventos" />
      <BoolField control={form.control} name="enable_news_notifications" label="Notificaciones de noticias" />
    </div>
  )
}
