"use client"

import { useFormContext, type Control } from "react-hook-form"
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { type ChurchConfigFormValues } from "@/modules/churches/validations/churcheValidation"

type Template = { id: string | number; name?: string; title?: string }

const labelFor = (tpl: Template) => tpl.name || tpl.title || String(tpl.id)

function SelectField({ control, name, label, templates, isLoading }: { control: Control<ChurchConfigFormValues>; name: keyof ChurchConfigFormValues["emails"]; label: string; templates: Template[]; isLoading?: boolean }) {
  return (
    <FormField
      control={control}
      name={`emails.${name}` as any}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <FormControl>
            <Select value={field.value ?? ""} onValueChange={field.onChange} disabled={isLoading}>
              <SelectTrigger>
                <SelectValue placeholder="Selecciona una plantilla" />
              </SelectTrigger>
              <SelectContent>
                {templates.map((tpl) => (
                  <SelectItem key={tpl.id} value={String(tpl.id)}>{labelFor(tpl)}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  )
}

export default function EmailTemplatesForm({ templates, isLoading }: { templates: Template[]; isLoading?: boolean }) {
  const form = useFormContext<ChurchConfigFormValues>()

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
      <SelectField control={form.control} name="birthday_email_template" label="Cumpleaños" templates={templates} isLoading={isLoading} />
      <SelectField control={form.control} name="service_reminder_email_template" label="Recordatorio de servicio" templates={templates} isLoading={isLoading} />
      <SelectField control={form.control} name="church_welcome_email_template" label="Bienvenida a la iglesia" templates={templates} isLoading={isLoading} />
      <SelectField control={form.control} name="event_invitation_email_template" label="Invitación a evento" templates={templates} isLoading={isLoading} />
      <SelectField control={form.control} name="general_notification_email_template" label="Notificación general" templates={templates} isLoading={isLoading} />
      <SelectField control={form.control} name="newsletter_email_template" label="Boletín (newsletter)" templates={templates} isLoading={isLoading} />
      <SelectField control={form.control} name="donation_receipt_email_template" label="Recibo de donación" templates={templates} isLoading={isLoading} />
    </div>
  )
}
