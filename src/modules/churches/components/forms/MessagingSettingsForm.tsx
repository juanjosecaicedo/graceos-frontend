"use client"

import { useFormContext, Controller } from "react-hook-form"
import { FormField, FormItem, FormLabel, FormControl, FormMessage, FormDescription } from "@/components/ui/form"
import { Checkbox } from "@/components/ui/checkbox"
import { type ChurchConfigFormValues } from "@/modules/churches/validations/churcheValidation"

export default function MessagingSettingsForm() {
  const form = useFormContext<ChurchConfigFormValues>()

  const BoolField = ({ name, label, description }: { name: keyof ChurchConfigFormValues["messaging"]; label: string; description?: string }) => (
    <FormField
      control={form.control}
      name={`messaging.${name}` as any}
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

  return (
    <div className="space-y-3 w-full">
      <BoolField name="enable_donation_receipt_sending" label="Enviar recibos de donación automáticamente" />
      <BoolField name="enable_sending_happy_birthday_messages" label="Enviar mensajes de cumpleaños" />
      <BoolField name="enable_sending_service_reminder_messages" label="Recordatorios de servicio" />
      <BoolField name="enable_public_registration" label="Registro público de nuevos miembros" />
      <BoolField name="enable_welcome_message_sending" label="Mensaje de bienvenida al nuevo miembro" />
    </div>
  )
}
