"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { toast } from "sonner"
import { AlertTriangle, Loader2, RefreshCw, Trash2, UploadCloud } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"
import { useTranslation } from "@/context/i18n-context"
import { useFileUpload, type FileWithPreview } from "@/hooks/use-file-upload"
import { useChurchesFromField } from "@/modules/churches/hooks/useChurchesQueries"
import { FileExtensionIcon, formatFileSize } from "./extension-groups"
import type { PickedFile } from "./types"

interface UploadItem {
  id: string
  file: File
  progress: number
  status: "uploading" | "completed" | "error"
  error?: string
}

interface FilePickerUploaderProps {
  folderId?: string
  churchId?: string | number
  acceptedExtensions: string[] | null
  multiple?: boolean
  maxFiles?: number
  onUploaded: (file: PickedFile) => void
}

async function uploadFile(
  file: File,
  folderId: string,
  ownerChurchId: string,
  onProgress: (percent: number) => void
): Promise<PickedFile> {
  const form = new FormData()
  form.append("file", file)
  form.append("folder_id", folderId)
  form.append("owner_church_id", ownerChurchId)

  const response = await new Promise<{ status: number; body: string }>((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open("POST", "/api/files")
    xhr.withCredentials = true
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress((event.loaded / event.total) * 100)
    }
    xhr.onload = () => resolve({ status: xhr.status, body: xhr.responseText })
    xhr.onerror = () => reject(new Error("Error de red al subir el archivo"))
    xhr.send(form)
  })

  const parsed = response.body ? JSON.parse(response.body) : null
  if (response.status < 200 || response.status >= 300) {
    throw new Error(parsed?.message || "No se pudo subir el archivo")
  }

  const attrs = parsed?.data?.attributes
  return {
    id: Number(parsed?.data?.id),
    name: attrs?.name ?? file.name,
    original_name: attrs?.original_name ?? file.name,
    file_type: attrs?.file_type ?? file.type,
    file_extension: attrs?.file_extension ?? file.name.split(".").pop() ?? "",
    size: attrs?.size ?? file.size,
    url: attrs?.url ?? "",
  }
}

export function FilePickerUploader({
  folderId,
  churchId,
  acceptedExtensions,
  multiple = false,
  maxFiles = multiple ? 10 : 1,
  onUploaded,
}: FilePickerUploaderProps) {
  const { t } = useTranslation()
  const [internalChurchId, setInternalChurchId] = useState<string | null>(
    churchId !== undefined ? String(churchId) : null
  )
  const { data: churchesData } = useChurchesFromField({ enabled: churchId === undefined })
  const churches = useMemo(() => churchesData?.data ?? [], [churchesData])

  const effectiveChurchId = churchId !== undefined ? String(churchId) : internalChurchId
  const acceptAttr = useMemo(
    () => (acceptedExtensions?.length ? acceptedExtensions.map((ext) => `.${ext}`).join(",") : "*"),
    [acceptedExtensions]
  )

  const [uploads, setUploads] = useState<UploadItem[]>([])
  const inFlight = useRef<Set<string>>(new Set())

  const [{ isDragging, errors }, { handleDragEnter, handleDragLeave, handleDragOver, handleDrop, openFileDialog, getInputProps }] =
    useFileUpload({
      maxFiles,
      accept: acceptAttr,
      multiple,
      onFilesChange: (newFiles: FileWithPreview[]) => {
        const queued = newFiles
          .filter((f): f is FileWithPreview & { file: File } => f.file instanceof File)
          .map((f) => ({ id: f.id, file: f.file, progress: 0, status: "uploading" as const }))
        setUploads(queued)
      },
    })

  useEffect(() => {
    if (!folderId || !effectiveChurchId) return

    for (const item of uploads) {
      if (item.status !== "uploading" || inFlight.current.has(item.id) || item.progress > 0) continue
      inFlight.current.add(item.id)

      uploadFile(item.file, folderId, effectiveChurchId, (percent) => {
        setUploads((prev) => prev.map((u) => (u.id === item.id ? { ...u, progress: percent } : u)))
      })
        .then((picked) => {
          setUploads((prev) => prev.map((u) => (u.id === item.id ? { ...u, progress: 100, status: "completed" } : u)))
          toast.success(t("file_picker.uploader.upload_success"), { position: "top-right" })
          onUploaded(picked)
        })
        .catch((error: Error) => {
          setUploads((prev) => prev.map((u) => (u.id === item.id ? { ...u, status: "error", error: error.message } : u)))
          toast.error(t("file_picker.uploader.upload_error"), { position: "top-right", description: error.message })
        })
        .finally(() => {
          inFlight.current.delete(item.id)
        })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uploads, folderId, effectiveChurchId])

  const retry = useCallback((id: string) => {
    setUploads((prev) => prev.map((u) => (u.id === id ? { ...u, status: "uploading", progress: 0, error: undefined } : u)))
  }, [])

  const remove = useCallback((id: string) => {
    setUploads((prev) => prev.filter((u) => u.id !== id))
  }, [])

  const isReady = !!folderId && !!effectiveChurchId

  return (
    <div className="flex flex-col gap-4">
      {!folderId && (
        <Alert variant="destructive">
          <AlertTriangle />
          <AlertTitle>{t("file_picker.uploader.folder_missing_title")}</AlertTitle>
          <AlertDescription>{t("file_picker.uploader.folder_missing_desc")}</AlertDescription>
        </Alert>
      )}

      {folderId && churchId === undefined && (
        <div className="flex flex-col gap-2">
          <Select value={internalChurchId ?? undefined} onValueChange={setInternalChurchId}>
            <SelectTrigger className="w-full sm:w-65">
              <SelectValue placeholder={t("file_picker.uploader.church_placeholder")} />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectLabel>{t("file_picker.uploader.church_label")}</SelectLabel>
                {churches.map((church) => (
                  <SelectItem key={church.id} value={String(church.id)}>
                    {church.attributes.name}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
          {!internalChurchId && (
            <p className="text-xs text-muted-foreground">{t("file_picker.uploader.church_hint")}</p>
          )}
        </div>
      )}

      <div
        className={cn(
          "relative flex flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed p-8 text-center transition-colors",
          isDragging ? "border-primary bg-primary/5" : "border-muted-foreground/25 hover:border-muted-foreground/40",
          !isReady && "pointer-events-none opacity-60"
        )}
        onDragEnter={isReady ? handleDragEnter : undefined}
        onDragLeave={isReady ? handleDragLeave : undefined}
        onDragOver={isReady ? handleDragOver : undefined}
        onDrop={isReady ? handleDrop : undefined}
      >
        <input {...getInputProps({ disabled: !isReady })} className="sr-only" />
        <div className="flex size-12 items-center justify-center rounded-full bg-muted">
          <UploadCloud className="size-6 text-muted-foreground" />
        </div>
        <div className="space-y-1">
          <p className="text-sm font-medium">
            {t("file_picker.uploader.dropzone_cta")}{" "}
            <button type="button" onClick={isReady ? openFileDialog : undefined} className="text-primary underline-offset-4 hover:underline">
              {t("file_picker.uploader.dropzone_browse")}
            </button>
          </p>
          <p className="text-xs text-muted-foreground">
            {acceptedExtensions?.length
              ? t("file_picker.uploader.accepted_formats", { formats: acceptedExtensions.join(", ") })
              : t("file_picker.uploader.all_formats")}
          </p>
        </div>
      </div>

      {errors.length > 0 && (
        <Alert variant="destructive">
          <AlertTriangle />
          <AlertTitle>{t("file_picker.uploader.error_title")}</AlertTitle>
          <AlertDescription>
            {errors.map((error, i) => (
              <p key={i}>{error}</p>
            ))}
          </AlertDescription>
        </Alert>
      )}

      {uploads.length > 0 && (
        <div className="flex flex-col gap-2">
          {uploads.map((item) => {
            return (
              <div key={item.id} className="flex items-center gap-3 rounded-lg border p-2.5">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-md bg-muted">
                  {item.status === "uploading" ? (
                    <Loader2 className="size-4 animate-spin text-muted-foreground" />
                  ) : (
                    <FileExtensionIcon extension={item.file.name.split(".").pop() ?? ""} className="size-4 text-muted-foreground" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{item.file.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {item.status === "error" ? item.error : formatFileSize(item.file.size)}
                  </p>
                  {item.status === "uploading" && (
                    <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary transition-all"
                        style={{ width: `${item.progress}%` }}
                      />
                    </div>
                  )}
                </div>
                {item.status === "error" ? (
                  <Button variant="outline" size="icon" className="size-8 shrink-0" onClick={() => retry(item.id)}>
                    <RefreshCw className="size-3.5" />
                  </Button>
                ) : item.status === "completed" ? (
                  <Button variant="ghost" size="icon" className="size-8 shrink-0" onClick={() => remove(item.id)}>
                    <Trash2 className="size-3.5" />
                  </Button>
                ) : null}
              </div>
            )
          })}
        </div>
      )}

    </div>
  )
}
