"use client"

import { useFormContext, type Control, type Path } from "react-hook-form"
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { type ChurchConfigFormValues } from "@/modules/churches/validations/churcheValidation"

type Template = { id: string | number; name?: string; title?: string }

const labelFor = (tpl: Template) => tpl.name || tpl.title || String(tpl.id)

function SelectField({ control, name, label, templates, isLoading }: { control: Control<ChurchConfigFormValues>; name: keyof ChurchConfigFormValues["emails"]; label: string; templates: Template[]; isLoading?: boolean }) {
  return (
    <FormField
      control={control}
      name={`emails.${name}` as Path<ChurchConfigFormValues>}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <FormControl>
            <Select value={(field.value as string) ?? ""} onValueChange={field.onChange} disabled={isLoading}>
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
      <SelectField control={form.control} name="birthday_mail_template" label="Cumpleaños" templates={templates} isLoading={isLoading} />
      <SelectField control={form.control} name="service_reminders_mail_template" label="Recordatorio de servicio" templates={templates} isLoading={isLoading} />
      <SelectField control={form.control} name="welcome_new_members_mail_template" label="Bienvenida a nuevos miembros" templates={templates} isLoading={isLoading} />
      <SelectField control={form.control} name="new_event_mail_template" label="Nuevo evento" templates={templates} isLoading={isLoading} />
      <SelectField control={form.control} name="update_event_mail_template" label="Actualización de evento" templates={templates} isLoading={isLoading} />
      <SelectField control={form.control} name="cancelled_event_mail_template" label="Evento cancelado" templates={templates} isLoading={isLoading} />
      <SelectField control={form.control} name="reminder_event_mail_template" label="Recordatorio de evento" templates={templates} isLoading={isLoading} />
      <SelectField control={form.control} name="news_mail_template" label="Noticias" templates={templates} isLoading={isLoading} />
    </div>
  )
}
