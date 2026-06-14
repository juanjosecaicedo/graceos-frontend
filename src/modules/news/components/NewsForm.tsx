'use client'

import { useRef, useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { newsSchema, type NewsFormData } from "@/modules/news/validations"
import { NewsAttributes } from "@/modules/news/types"
import { useNewsMutations } from "@/modules/news/hooks/useNewsMutations"
import { useSettings } from "@/context/settings-context"
import { useToast } from "@/hooks/use-toast"
import { useTranslation } from "@/context/i18n-context"
import { filesApi } from "@/modules/storage-manager/api/files"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { TerminalIcon } from "lucide-react"
import ChurchField from "@/components/forms/ChurchField"
import AIFileUpload, { UploadedFile } from "@/components/ui/ai-file-upload"
import { RichTextEditor, type RichTextEditorRef } from "@/components/rich-editor/rich-text-editor"
import { Label } from "@/components/ui/label"

interface NewsFormProps {
  mode: "create" | "edit"
  initial_data?: NewsAttributes & { id?: string }
  id?: string
}

export function NewsForm({ mode, initial_data, id }: NewsFormProps) {
  const router = useRouter()
  const { toast } = useToast()
  const { get } = useSettings()
  const { t } = useTranslation()
  const { create, update } = useNewsMutations()

  const folderId = get<string>("media_gallery_folder")
  const isFolderIdValid = folderId && parseInt(folderId) > 0

  const [files, setFiles] = useState<UploadedFile[]>([])
  const editorRef = useRef<RichTextEditorRef | null>(null)

  const handleEditorReady = (methods: RichTextEditorRef) => {
    if (initial_data?.content) {
      methods.injectHTML(initial_data.content)
    }
  }

  const form = useForm<NewsFormData>({
    resolver: zodResolver(newsSchema) as any,
    defaultValues: {
      title: initial_data?.title ?? "",
      content: initial_data?.content ?? "",
      category: (initial_data?.category as any) ?? "announcement",
      status: initial_data?.status === "archived" ? "draft" : (initial_data?.status ?? "draft"),
      published_at: initial_data?.published_at ?? null,
      church_id: initial_data?.church_id ?? null,
      file_id: initial_data?.file_id ?? null,
      notification_recipients: initial_data?.notification_recipients ?? { options: "all" },
    },
  })

  useEffect(() => {
    const fileResource = initial_data?.file?.data
    if (fileResource) {
      const attrs = fileResource.attributes
      const mockFile = new File([], attrs.name, { type: attrs.file_type })
      setFiles([{
        id: String(initial_data!.file_id),
        file: mockFile,
        preview: attrs.url,
        status: "completed",
        progress: 100,
      }])
    }
  }, [])

  const handleRemove = async (fileId: string) => {
    const currentFileId = form.getValues("file_id")
    if (currentFileId && String(currentFileId) === fileId) {
      try {
        await filesApi.delete(currentFileId)
        toast({ title: t("news.messages.upload_delete_success") })
      } catch {
        toast({ title: t("news.messages.upload_delete_error"), variant: "destructive" })
      }
    }
    setFiles([])
    form.setValue("file_id", null)
  }

  const handleUpload = async (uploadFiles: File[]) => {
    const file = uploadFiles[0]
    if (!file) return
    if (!isFolderIdValid) {
      toast({ title: t("news.messages.upload_folder_error"), variant: "destructive" })
      return
    }
    const church_id = form.getValues("church_id")
    if (!church_id) {
      toast({ title: t("news.messages.upload_church_error"), variant: "destructive" })
      return
    }

    const tempId = Math.random().toString(36).substring(7)
    const localPreview = URL.createObjectURL(file)
    setFiles([{ id: tempId, file, preview: localPreview, status: "uploading", progress: 0 }])

    let simulated = 0
    const interval = setInterval(() => {
      simulated = Math.min(simulated + Math.random() * 20, 85)
      setFiles(prev => prev.map(f => f.id === tempId ? { ...f, progress: Math.round(simulated) } : f))
    }, 300)

    try {
      const formData = new FormData()
      formData.append("file", file)
      formData.append("folder_id", folderId)
      formData.append("owner_church_id", String(church_id))
      const data = await filesApi.upload(formData) as any
      clearInterval(interval)

      const fileData = data?.file?.data
      const fileId = fileData?.id
      const serverUrl = fileData?.attributes?.url

      if (fileId) {
        form.setValue("file_id", fileId)
        if (serverUrl) URL.revokeObjectURL(localPreview)
        setFiles([{ id: String(fileId), file, preview: serverUrl || localPreview, status: "completed", progress: 100 }])
        toast({ title: t("news.messages.upload_success") })
      }
    } catch (error) {
      clearInterval(interval)
      setFiles([{ id: tempId, file, preview: localPreview, status: "error", error: t("news.messages.upload_error") }])
      toast({
        title: t("news.messages.upload_error"),
        description: error instanceof Error ? error.message : undefined,
        variant: "destructive",
      })
    }
  }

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
          form={form as any}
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

        <div className="space-y-2">
          <label className="text-sm font-medium leading-none">{t("news.form.image_label")}</label>
          {isFolderIdValid ? (
            <AIFileUpload
              uploadedFiles={files}
              onFileRemove={handleRemove}
              maxFiles={1}
              onFilesSelected={handleUpload}
              acceptedTypes={["image/*"]}
              title={t("news.form.upload_title")}
              description={t("news.form.upload_desc")}
            />
          ) : (
            <Alert variant="destructive">
              <TerminalIcon className="h-4 w-4" />
              <AlertTitle>{t("news.form.upload_warning_title")}</AlertTitle>
              <AlertDescription>{t("news.form.upload_warning_desc")}</AlertDescription>
            </Alert>
          )}
        </div>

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
            className="border border-1 rounded-md"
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
