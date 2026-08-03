'use client'

import { useRef, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useQuery } from "@tanstack/react-query"
import { eventSchema, type EventFormData } from "@/modules/events/validations"
import { EventAttributes } from "@/modules/events/types"
import { useEventsMutations } from "@/modules/events/hooks/useEventsMutations"
import { useTranslation } from "@/context/i18n-context"
import { filesApi } from "@/modules/storage-manager/api/files"
import type { FileResource } from "@/modules/storage-manager/types/files"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import ChurchField from "@/components/forms/ChurchField"
import { NotificationRecipientsField } from "@/modules/events/components/notification-recipients-field"
import { FilePickerField, type PickedFile } from "@/components/file-picker"
import { RichTextEditor, type RichTextEditorRef } from "@/components/rich-editor/rich-text-editor"

interface EventFormProps {
  mode: "create" | "edit"
  initial_data?: EventAttributes
  id?: string
  /** Overrides the ?start_date/?end_date query params (e.g. embedding the
   *  form in a modal opened from a calendar slot click, where there's no
   *  navigable URL to carry them). Only used in create mode. */
  defaultStartDate?: string
  defaultEndDate?: string
  /** When provided, replaces the default router.push("/events") + refresh
   *  navigation - lets a modal host close itself after a successful save. */
  onSuccess?: () => void
  /** Renders a Cancel button next to Submit - only meaningful in a modal. */
  onCancel?: () => void
}

const toSqlDateTime = (value: string) => {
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

  // Hydrates the picker preview once the initial file's attributes arrive,
  // without an effect (React's documented pattern for state synced from a query).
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
      start_date: initial_data?.start_date
        ? initial_data.start_date.replace(' ', 'T').slice(0, 16)
        : "",
      end_date: initial_data?.end_date
        ? initial_data.end_date.replace(' ', 'T').slice(0, 16)
        : "",
    }
  }

  const { start_date: defaultStart, end_date: defaultEnd } = getDefaultDates()

  const getNotificationRecipients = () => {
    if (!initial_data?.notification_recipients) return { option: "all" as const }
    const nr = initial_data.notification_recipients
    return typeof nr === 'string' ? JSON.parse(nr) : nr
  }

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
      notification_recipients: getNotificationRecipients(),
    },
  })

  const watchedCategory = useWatch({ control: form.control, name: "category" })
  const watchedChurchId = useWatch({ control: form.control, name: "church_id" })

  const onSubmit = async (data: EventFormData) => {
    const payload = {
      ...data,
      start_date: toSqlDateTime(data.start_date),
      end_date: toSqlDateTime(data.end_date),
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
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-2">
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
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="start_date">{t("events.form.start_label")}</Label>
            <Input
              id="start_date"
              type="datetime-local"
              {...form.register("start_date")}
              className={form.formState.errors.start_date ? "border-red-500" : ""}
            />
            {form.formState.errors.start_date && (
              <p className="text-sm text-red-500">{form.formState.errors.start_date.message}</p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="end_date">{t("events.form.end_label")}</Label>
            <Input
              id="end_date"
              type="datetime-local"
              {...form.register("end_date")}
              className={form.formState.errors.end_date ? "border-red-500" : ""}
            />
            {form.formState.errors.end_date && (
              <p className="text-sm text-red-500">{form.formState.errors.end_date.message}</p>
            )}
          </div>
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

        <div className="grid grid-cols-2 gap-4">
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
              </SelectContent>
            </Select>
            {form.formState.errors.category && (
              <p className="text-sm text-red-500">{form.formState.errors.category.message}</p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="expected_attendees">{t("events.form.attendees_label")}</Label>
            <Input
              id="expected_attendees"
              type="number"
              placeholder={t("events.form.attendees_placeholder")}
              onChange={(e) => {
                const value = e.target.value
                if (!value) return
                form.setValue("expected_attendees", parseInt(value))
              }}
              defaultValue={initial_data?.expected_attendees ?? undefined}
            />
            {form.formState.errors.expected_attendees && (
              <p className="text-sm text-red-500">{form.formState.errors.expected_attendees.message}</p>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <ChurchField
            form={form}
            name="church_id"
            label={t("events.form.church_label")}
            placeholder={t("events.form.church_placeholder")}
          />
        </div>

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

        <div className="space-y-2">
          <NotificationRecipientsField form={form} />
        </div>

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

        <div className="flex justify-end gap-2 pt-2">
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
