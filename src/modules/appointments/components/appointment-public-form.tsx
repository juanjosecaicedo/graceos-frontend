'use client'

import * as z from "zod"
import { Button } from "@/components/ui/button"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Textarea } from "@/components/ui/textarea"
import { useTranslation } from "@/context/i18n-context"
import { useAppointmenPublicCategories } from "../hooks/useAppointmentsQueries"
import { useForm, useWatch } from "react-hook-form"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import DateTimeField from "@/components/forms/DateTimeField"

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
  const { data: categoriesData, isLoading: categoriesLoading } = useAppointmenPublicCategories({})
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

        <FormField
          control={form.control}
          name="appointment_category_id"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("appointments.form.category_label") || "Categoría"}</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value ? String(field.value) : undefined}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder={t("appointments.form.category_placeholder") || "Seleccionar categoría..."} />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {categoriesData?.data.map((category) => (
                    <SelectItem key={category.id} value={category.id.toString()}>
                      {category.attributes.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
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
          <FormField
            control={form.control}
            name="meeting_link"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("appointments.form.meeting_link_label") || "Enlace de Reunión (Opcional)"}</FormLabel>
                <FormControl>
                  <Input placeholder="https://meet.google.com/..." {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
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