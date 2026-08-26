'use client'

import * as z from "zod"
import { Button } from "@/components/ui/button"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Textarea } from "@/components/ui/textarea"
import { useTranslation } from "@/context/i18n-context"
import { useForm, useWatch } from "react-hook-form"
import DateTimeField from "@/components/forms/DateTimeField"
import AppointmentCategoryComboboxField from "@/components/AppointmentCategory"

import { Video } from "lucide-react"

export const appointmentPublicFormSchema = z.object({
  appointment_category_id: z.string().or(z.number()),
  member_id: z.string().or(z.number()),
  type: z.enum(["in_person", "virtual"]),
  scheduled_at: z.string(),
  notes: z.string().optional(),
  location: z.string().optional(),
  meeting_link: z.string().optional(),
})

interface AppointmentPublicFormProps {
  form: ReturnType<typeof useForm<z.infer<typeof appointmentPublicFormSchema>>>
  member_id: string | number
  onSubmit?: (data: z.infer<typeof appointmentPublicFormSchema>) => void
  isSubmitting?: boolean
}

export default function AppointmentPublicForm({ form, member_id, onSubmit, isSubmitting = false }: AppointmentPublicFormProps) {
  const { t } = useTranslation()
  const watchType = useWatch({ control: form.control, name: 'type' })

  const handleSubmit = (data: z.infer<typeof appointmentPublicFormSchema>) => {
    if (onSubmit) {
      onSubmit(data)
    } else {
      console.log(data)
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="type"
          render={({ field }) => (
            <FormItem className="space-y-3">
              <FormLabel>{t("appointments.form.type_label") || "Tipo de cita"}</FormLabel>
              <FormControl>
                <RadioGroup
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                  className="flex flex-col space-y-1"
                >
                  <FormItem className="flex items-center space-x-3 space-y-0">
                    <FormControl>
                      <RadioGroupItem value="in_person" />
                    </FormControl>
                    <FormLabel className="font-normal">
                      {t("appointments.form.in_person") || "Presencial"}
                    </FormLabel>
                  </FormItem>
                  <FormItem className="flex items-center space-x-3 space-y-0">
                    <FormControl>
                      <RadioGroupItem value="virtual" />
                    </FormControl>
                    <FormLabel className="font-normal">
                      {t("appointments.form.virtual") || "Virtual"}
                    </FormLabel>
                  </FormItem>
                </RadioGroup>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Category Field with Infinite Scroll Combobox */}
        <FormField
          control={form.control}
          name="appointment_category_id"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel>{t("appointments.form.category_label") || "Categoría"}</FormLabel>
              <AppointmentCategoryComboboxField
                type="formField"
                field={field}
                placeholder={t("appointments.form.category_placeholder") || "Seleccionar categoría..."}
                emptyMessage={t("appointments.categories.empty") || "No hay categorías"}
              />
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Date & Time Field using reusable DateTimeField component */}
        <DateTimeField
          form={form}
          name="scheduled_at"
          label={t("appointments.form.scheduled_at_label") || "Fecha y Hora de la Cita"}
          placeholder={t("appointments.form.scheduled_at_placeholder") || "Seleccione la fecha y hora"}
          allowPastDates={false}
        />

        {watchType === "in_person" && (
          <FormField
            control={form.control}
            name="location"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("appointments.form.location_label") || "Ubicación / Dirección"}</FormLabel>
                <FormControl>
                  <Input placeholder={t("appointments.form.location_placeholder") || "Ej. Sede Principal - Sala 1"} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        )}

        {watchType === "virtual" && (
          <div className="flex items-start gap-3.5 p-4 rounded-xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-800/60 text-blue-900 dark:text-blue-200 transition-all duration-200 animate-in fade-in-50">
            <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/60 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5">
              <Video className="h-5 w-5" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-semibold text-blue-950 dark:text-blue-100">
                {t("appointments.form.virtual_notice_title") || "Enlace de reunión virtual"}
              </p>
              <p className="text-xs text-blue-700 dark:text-blue-300 leading-relaxed">
                {t("appointments.form.virtual_notice_description") || "Un usuario administrador asignará y compartirá el enlace para tu cita virtual una vez confirmada la solicitud."}
              </p>
            </div>
          </div>
        )}

        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("appointments.form.notes_label") || "Notas / Motivo de la Cita"}</FormLabel>
              <FormControl>
                <Textarea placeholder={t("appointments.form.notes_placeholder") || "Escriba aquí los detalles..."} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" disabled={isSubmitting} className="w-full">
          {isSubmitting ? "Enviando..." : (t("appointments.form.submit") || "Solicitar Cita")}
        </Button>
      </form>
    </Form>
  )
}