'use client'

import { useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { useForm, useWatch, type Resolver } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { newsSchema, type NewsFormData } from "@/modules/news/validations"
import { NewsAttributes } from "@/modules/news/types"
import { useNewsMutations } from "@/modules/news/hooks/useNewsMutations"
import { useTranslation } from "@/context/i18n-context"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import ChurchField from "@/components/forms/ChurchField"
import { FilePickerField, type PickedFile } from "@/components/file-picker"
import { RichTextEditor, type RichTextEditorRef } from "@/components/rich-editor/rich-text-editor"
import { Label } from "@/components/ui/label"

interface NewsFormProps {
  mode: "create" | "edit"
  initial_data?: NewsAttributes & { id?: string }
  id?: string
}

export function NewsForm({ mode, initial_data, id }: NewsFormProps) {
  const router = useRouter()
  const { t } = useTranslation()
  const { create, update } = useNewsMutations()

  const [selectedFile, setSelectedFile] = useState<PickedFile | null>(() => {
    const resource = initial_data?.file?.data
    if (!resource) return null
    return {
      id: Number(resource.id),
      name: resource.attributes.name,
      original_name: resource.attributes.original_name,
      file_type: resource.attributes.file_type,
      file_extension: resource.attributes.file_extension,
      size: resource.attributes.size,
      url: resource.attributes.url,
    }
  })
  const editorRef = useRef<RichTextEditorRef | null>(null)

  const handleEditorReady = (methods: RichTextEditorRef) => {
    if (initial_data?.content) {
      methods.injectHTML(initial_data.content)
    }
  }

  const form = useForm<NewsFormData>({
    resolver: zodResolver(newsSchema) as Resolver<NewsFormData>,
    defaultValues: {
      title: initial_data?.title ?? "",
      content: initial_data?.content ?? "",
      category: (initial_data?.category as NewsFormData["category"]) ?? "announcement",
      status: initial_data?.status === "archived" ? "draft" : (initial_data?.status ?? "draft"),
      published_at: initial_data?.published_at ?? null,
      church_id: initial_data?.church_id ?? null,
      file_id: initial_data?.file_id ?? null,
      notification_recipients: initial_data?.notification_recipients ?? { options: "all" },
    },
  })

  const watchedChurchId = useWatch({ control: form.control, name: "church_id" })

  const onSubmit = async (data: NewsFormData) => {
    if (mode === "create") {
      await create.mutateAsync(data)
    } else {
      await update.mutateAsync({ id: id!, ...data })
    }
    router.push("/news")
    router.refresh()
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">

        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("news.form.title_label")}</FormLabel>
              <FormControl>
                <Input placeholder={t("news.form.title_placeholder")} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <ChurchField
          form={form}
          name="church_id"
          label={t("news.form.church_label")}
          placeholder={t("news.form.church_placeholder")}
        />

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="category"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("news.form.category_label")}</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder={t("news.form.category_placeholder")} />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="announcement">{t("news.categories.announcement")}</SelectItem>
                    <SelectItem value="event">{t("news.categories.event")}</SelectItem>
                    <SelectItem value="internal">{t("news.categories.internal")}</SelectItem>
                    <SelectItem value="campaign">{t("news.categories.campaign")}</SelectItem>
                    <SelectItem value="testimony">{t("news.categories.testimony")}</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="status"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("news.form.status_label")}</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder={t("news.form.status_placeholder")} />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="draft">{t("news.status.draft")}</SelectItem>
                    <SelectItem value="published">{t("news.status.published")}</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="published_at"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("news.form.published_at_label")}</FormLabel>
              <FormControl>
                <Input
                  type="datetime-local"
                  value={field.value ?? ""}
                  onChange={(e) => field.onChange(e.target.value || null)}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FilePickerField
          label={t("news.form.image_label")}
          value={selectedFile}
          onChange={(file) => {
            setSelectedFile(file)
            form.setValue("file_id", file?.id ?? null)
          }}
          accept={["image/*"]}
          churchId={watchedChurchId ?? undefined}
        />

        <div className="space-y-2 pt-2 border-t">
          <p className="text-sm font-medium">{t("news.recipients.title")}</p>
          <FormField
            control={form.control}
            name="notification_recipients.options"
            render={({ field }) => (
              <FormItem>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder={t("news.recipients.placeholder")} />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="all">{t("news.recipients.all")}</SelectItem>
                    <SelectItem value="local_church">{t("news.recipients.local_church")}</SelectItem>
                    <SelectItem value="members">{t("news.recipients.members")}</SelectItem>
                    <SelectItem value="church_leaders">{t("news.recipients.church_leaders")}</SelectItem>
                    <SelectItem value="teams">{t("news.recipients.teams")}</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="content">{t("news.form.content_label")}</Label>
          <RichTextEditor
            ref={editorRef}
            className="border border rounded-md"
            onReady={handleEditorReady}
            onChange={(_markdown, html) => {
              form.setValue("content", html, { shouldValidate: false })
            }}
          />
          {form.formState.errors.content && (
            <p className="text-sm text-destructive">{form.formState.errors.content.message}</p>
          )}
        </div>

        <div className="flex justify-end pt-2">
          <Button type="submit" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting
              ? t("news.form.btn_saving")
              : mode === "create" ? t("news.form.btn_create") : t("news.form.btn_update")}
          </Button>
        </div>

      </form>
    </Form>
  )
}
