'use client'

import { useRef, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useQuery } from "@tanstack/react-query"
import { eventSchema, type EventFormData } from "@/modules/events/validations"
import { EventAttributes, EventLocationType, EventTargetAudience } from "@/modules/events/types"
import { useEventsMutations } from "@/modules/events/hooks/useEventsMutations"
import { useTranslation } from "@/context/i18n-context"
import { filesApi } from "@/modules/storage-manager/api/files"
import type { FileResource } from "@/modules/storage-manager/types/files"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import ChurchField from "@/components/forms/ChurchField"
import DateTimeField from "@/components/forms/DateTimeField"
import PriceField from "@/components/forms/PriceField"
import { CurrencySelectField } from "@/components/forms/CurrencySelectField"
import { NotificationRecipientsField } from "@/components/notification-recipients-field"
import { FilePickerField, type PickedFile } from "@/components/file-picker"
import { RichTextEditor, type RichTextEditorRef } from "@/components/rich-editor/rich-text-editor"
import { Users, DollarSign, Globe, Video, MapPin } from "lucide-react"

interface EventFormProps {
  mode: "create" | "edit"
  initial_data?: EventAttributes
  id?: string
  defaultStartDate?: string
  defaultEndDate?: string
  onSuccess?: () => void
  onCancel?: () => void
}

const toSqlDateTime = (value?: string | null) => {
  if (!value) return null
  const withSpace = value.replace('T', ' ')
  return withSpace.length === 16 ? `${withSpace}:00` : withSpace
}

export function EventForm({
  mode,
  initial_data,
  id,
  defaultStartDate,
  defaultEndDate,
  onSuccess,
  onCancel,
}: EventFormProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { t } = useTranslation()
  const { createEvent, updateEvent } = useEventsMutations()

  const { data: initialFileData } = useQuery({
    queryKey: ['files', 'detail', initial_data?.file_id],
    queryFn: () => filesApi.get(initial_data!.file_id!) as Promise<{ data: FileResource }>,
    enabled: !!initial_data?.file_id,
  })

  const [selectedFile, setSelectedFile] = useState<PickedFile | null>(null)
  const [hydratedFileId, setHydratedFileId] = useState<number | undefined>(undefined)

  const initialFileResource = initialFileData?.data
  if (initialFileResource && Number(initialFileResource.id) !== hydratedFileId) {
    setHydratedFileId(Number(initialFileResource.id))
    setSelectedFile({
      id: Number(initialFileResource.id),
      name: initialFileResource.attributes.name,
      original_name: initialFileResource.attributes.original_name,
      file_type: initialFileResource.attributes.file_type,
      file_extension: initialFileResource.attributes.file_extension,
      size: initialFileResource.attributes.size,
      url: initialFileResource.attributes.url,
    })
  }

  const editorRef = useRef<RichTextEditorRef | null>(null)

  const handleEditorReady = (methods: RichTextEditorRef) => {
    if (initial_data?.description) {
      methods.injectHTML(initial_data.description)
    }
  }

  const getDefaultDates = () => {
    if (mode === "create") {
      const start = defaultStartDate ?? searchParams.get("start_date") ?? ""
      const end = defaultEndDate ?? searchParams.get("end_date") ?? ""
      return { start_date: start, end_date: end }
    }
    return {
      start_date: initial_data?.start_date ?? "",
      end_date: initial_data?.end_date ?? "",
    }
  }

  const { start_date: defaultStart, end_date: defaultEnd } = getDefaultDates()

  const form = useForm<EventFormData>({
    resolver: zodResolver(eventSchema),
    defaultValues: {
      title: initial_data?.title ?? "",
      description: initial_data?.description ?? "",
      start_date: defaultStart,
      end_date: defaultEnd,
      location: initial_data?.location ?? "",
      category: (initial_data?.category as EventFormData["category"]) ?? "culto",
      expected_attendees: initial_data?.expected_attendees ?? 0,
      church_id: initial_data?.church_id ?? undefined,
      file_id: initial_data?.file_id ?? undefined,
      notification_recipients: initial_data?.notification_recipients ?? { mode: "all" },
      target_audience: initial_data?.target_audience ?? "general",
      location_type: initial_data?.location_type ?? "in_person",
      meeting_link: initial_data?.meeting_link ?? "",

      requires_registration: initial_data?.requires_registration ?? false,
      registration_start_date: initial_data?.registration_start_date ?? "",
      registration_end_date: initial_data?.registration_end_date ?? "",
      max_capacity: initial_data?.max_capacity ?? undefined,
      allow_guest_registration: initial_data?.allow_guest_registration ?? true,
      is_public: initial_data?.is_public ?? true,

      is_paid: initial_data?.is_paid ?? false,
      price: initial_data?.price ?? 0,
      currency: initial_data?.currency ?? "COP",
    },
  })

  const watchedCategory = useWatch({ control: form.control, name: "category" })
  const watchedChurchId = useWatch({ control: form.control, name: "church_id" })
  const watchedLocationType = useWatch({ control: form.control, name: "location_type" })
  const watchedTargetAudience = useWatch({ control: form.control, name: "target_audience" })
  const watchedRequiresRegistration = useWatch({ control: form.control, name: "requires_registration" })
  const watchedIsPaid = useWatch({ control: form.control, name: "is_paid" })
  const watchedStartDate = useWatch({ control: form.control, name: "start_date" })
  const watchedRegStartDate = useWatch({ control: form.control, name: "registration_start_date" })

  const onSubmit = async (data: EventFormData) => {
    const payload = {
      ...data,
      start_date: toSqlDateTime(data.start_date)!,
      end_date: toSqlDateTime(data.end_date)!,
      registration_start_date: data.requires_registration ? toSqlDateTime(data.registration_start_date) : null,
      registration_end_date: data.requires_registration ? toSqlDateTime(data.registration_end_date) : null,
    }

    if (mode === "create") {
      await createEvent.mutateAsync(payload)
    } else {
      await updateEvent.mutateAsync({ id: id!, ...payload })
    }
    if (onSuccess) {
      onSuccess()
      return
    }
    router.push("/events")
    router.refresh()
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        {/* Información General */}
        <div className="space-y-4">
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("events.form.title_label")}</FormLabel>
                <FormControl>
                  <Input placeholder={t("events.form.title_placeholder")} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <DateTimeField
              form={form as any}
              name="start_date"
              label={t("events.form.start_label")}
              placeholder={t("events.form.start_placeholder") ?? "Seleccionar fecha y hora de inicio"}
            />
            <DateTimeField
              form={form as any}
              name="end_date"
              label={t("events.form.end_label")}
              placeholder={t("events.form.end_placeholder") ?? "Seleccionar fecha y hora de fin"}
              minDate={watchedStartDate ? new Date(watchedStartDate) : undefined}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="location_type">{t("events.form.location_type_label") || "Tipo de Ubicación"}</Label>
              <Select
                value={watchedLocationType}
                onValueChange={(val) => form.setValue("location_type", val as EventLocationType)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Seleccionar tipo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="in_person">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-emerald-600" />
                      <span>{t("events.location_type.in_person") || "Presencial"}</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="online">
                    <div className="flex items-center gap-2">
                      <Video className="h-4 w-4 text-blue-600" />
                      <span>{t("events.location_type.online") || "En Línea (Virtual)"}</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="hybrid">
                    <div className="flex items-center gap-2">
                      <Globe className="h-4 w-4 text-purple-600" />
                      <span>{t("events.location_type.hybrid") || "Híbrido"}</span>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="location">{t("events.form.location_label")}</Label>
              <Input
                id="location"
                placeholder={t("events.form.location_placeholder")}
                {...form.register("location")}
                className={form.formState.errors.location ? "border-red-500" : ""}
              />
              {form.formState.errors.location && (
                <p className="text-sm text-red-500">{form.formState.errors.location.message}</p>
              )}
            </div>

            {(watchedLocationType === "online" || watchedLocationType === "hybrid") && (
              <div className="space-y-2">
                <Label htmlFor="meeting_link">{t("events.form.meeting_link_label") || "Enlace de Reunión"}</Label>
                <Input
                  id="meeting_link"
                  placeholder="https://zoom.us/j/..."
                  {...form.register("meeting_link")}
                />
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="category">{t("events.form.category_label")}</Label>
              <Select
                value={watchedCategory}
                onValueChange={(value) => form.setValue("category", value as EventFormData["category"])}
              >
                <SelectTrigger className={cn("w-full", form.formState.errors.category && "border-red-500")}>
                  <SelectValue placeholder={t("events.form.category_placeholder")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="culto">Culto</SelectItem>
                  <SelectItem value="conferencia">Conferencia</SelectItem>
                  <SelectItem value="retiro">Retiro</SelectItem>
                  <SelectItem value="reunión">Reunión</SelectItem>
                  <SelectItem value="evento_especial">Evento Especial</SelectItem>
                  <SelectItem value="taller">Taller</SelectItem>
                  <SelectItem value="otro">Otro</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="target_audience">{t("events.form.target_audience_label") || "Audiencia Objetivo"}</Label>
              <Select
                value={watchedTargetAudience}
                onValueChange={(val) => form.setValue("target_audience", val as EventTargetAudience)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Seleccionar audiencia" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="general">{t("events.target_audience.general") || "General (Todos)"}</SelectItem>
                  <SelectItem value="youth">{t("events.target_audience.youth") || "Jóvenes"}</SelectItem>
                  <SelectItem value="kids">{t("events.target_audience.kids") || "Niños"}</SelectItem>
                  <SelectItem value="men">{t("events.target_audience.men") || "Hombres"}</SelectItem>
                  <SelectItem value="women">{t("events.target_audience.women") || "Mujeres"}</SelectItem>
                  <SelectItem value="couples">{t("events.target_audience.couples") || "Parejas / Matrimonios"}</SelectItem>
                  <SelectItem value="seniors">{t("events.target_audience.seniors") || "Adultos Mayores"}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="expected_attendees">{t("events.form.attendees_label")}</Label>
              <Input
                id="expected_attendees"
                type="number"
                placeholder={t("events.form.attendees_placeholder")}
                value={form.watch("expected_attendees") ?? ""}
                onChange={(e) => {
                  const val = e.target.value ? parseInt(e.target.value) : undefined;
                  form.setValue("expected_attendees", val);
                }}
              />
            </div>
          </div>
        </div>

        {/* Sección Inscripción & Aforo */}
        <Card className="border border-border/80 shadow-xs">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                <CardTitle className="text-base font-semibold">
                  {t("events.form.registration_section_title") || "Inscripción & Aforo"}
                </CardTitle>
              </div>
              <FormField
                control={form.control}
                name="requires_registration"
                render={({ field }) => (
                  <FormItem className="flex items-center gap-2 space-y-0">
                    <FormLabel className="text-sm font-normal text-muted-foreground">
                      ¿Requiere inscripción previa?
                    </FormLabel>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
            </div>
            <CardDescription>
              Configura los límites de aforo, el período de inscripción y permisos de invitados.
            </CardDescription>
          </CardHeader>

          {watchedRequiresRegistration && (
            <CardContent className="space-y-4 pt-0">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                <DateTimeField
                  form={form as any}
                  name="registration_start_date"
                  label={t("events.form.reg_start_label") || "Inicio de inscripciones"}
                />
                <DateTimeField
                  form={form as any}
                  name="registration_end_date"
                  label={t("events.form.reg_end_label") || "Cierre de inscripciones"}
                  minDate={watchedRegStartDate ? new Date(watchedRegStartDate) : undefined}
                />
                <div className="space-y-2">
                  <Label htmlFor="max_capacity">
                    {t("events.form.max_capacity_label") || "Aforo / Capacidad Máxima"}
                  </Label>
                  <Input
                    id="max_capacity"
                    type="number"
                    placeholder="Sin límite (Opcional)"
                    value={form.watch("max_capacity") ?? ""}
                    onChange={(e) => {
                      const val = e.target.value ? parseInt(e.target.value) : undefined;
                      form.setValue("max_capacity", val);
                    }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-border/40">
                <FormField
                  control={form.control}
                  name="allow_guest_registration"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-2xs">
                      <div className="space-y-0.5">
                        <FormLabel className="text-sm font-medium">Permitir registro de invitados</FormLabel>
                        <FormDescription className="text-xs">
                          Permite que personas no registradas como miembros se inscriban
                        </FormDescription>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="is_public"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-2xs">
                      <div className="space-y-0.5">
                        <FormLabel className="text-sm font-medium">Visibilidad e inscripción pública</FormLabel>
                        <FormDescription className="text-xs">
                          El evento será visible para inscripciones públicas en la web / app
                        </FormDescription>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          )}
        </Card>

        {/* Sección Precio y Cobro */}
        <Card className="border border-border/80 shadow-xs">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <DollarSign className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                <CardTitle className="text-base font-semibold">
                  {t("events.form.payment_section_title") || "Precio & Cobro"}
                </CardTitle>
              </div>
              <FormField
                control={form.control}
                name="is_paid"
                render={({ field }) => (
                  <FormItem className="flex items-center gap-2 space-y-0">
                    <FormLabel className="text-sm font-normal text-muted-foreground">
                      ¿Es un evento de pago?
                    </FormLabel>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
            </div>
            <CardDescription>
              Determina el valor de la inscripción para los asistentes.
            </CardDescription>
          </CardHeader>

          {watchedIsPaid && (
            <CardContent className="space-y-4 pt-0">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <PriceField
                  form={form as any}
                  name="price"
                  label={t("events.form.price_label") || "Precio por inscripción"}
                  placeholder="0.00"
                  currency={form.watch("currency") || "COP"}
                />

                <CurrencySelectField
                  form={form as any}
                  name="currency"
                  label={t("events.form.currency_label") || "Moneda"}
                />
              </div>
            </CardContent>
          )}
        </Card>

        {/* Organización, Archivos y Notificaciones */}
        <div className="space-y-4">
          <ChurchField
            form={form as any}
            name="church_id"
            label={t("events.form.church_label")}
            placeholder={t("events.form.church_placeholder")}
          />

          <FilePickerField
            label={t("events.form.upload_title")}
            value={selectedFile}
            onChange={(file) => {
              setSelectedFile(file)
              form.setValue('file_id', file?.id ?? null)
            }}
            accept={["image/*"]}
            churchId={watchedChurchId}
          />

          <NotificationRecipientsField form={form as any} />

          <div className="space-y-2">
            <Label>{t("events.form.desc_label")}</Label>
            <RichTextEditor
              ref={editorRef}
              className="border rounded-md"
              onReady={handleEditorReady}
              onChange={(_markdown, html) => {
                form.setValue('description', html, { shouldValidate: false })
              }}
            />
            {form.formState.errors.description && (
              <p className="text-sm text-red-500">{form.formState.errors.description.message}</p>
            )}
          </div>
        </div>

        {/* Acciones */}
        <div className="flex justify-end gap-2 pt-4">
          {onCancel && (
            <Button type="button" variant="outline" onClick={onCancel}>
              {t("common.cancel")}
            </Button>
          )}
          <Button type="submit" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting
              ? t("events.form.btn_saving")
              : mode === "create"
                ? t("events.form.btn_create")
                : t("events.form.btn_update")}
          </Button>
        </div>
      </form>
    </Form>
  )
}
