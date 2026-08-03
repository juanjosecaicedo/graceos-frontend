"use client"

import { useState } from "react"
import { ImagePlus, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useTranslation } from "@/context/i18n-context"
import { cn } from "@/lib/utils"
import { FilePickerDialog } from "./file-picker-dialog"
import { FileExtensionIcon, formatFileSize, isImageExtension } from "./extension-groups"
import type { PickedFile } from "./types"

export interface FilePickerFieldValue {
  id: number
  name?: string
  url?: string
  file_extension?: string
  size?: number
}

interface FilePickerFieldProps {
  value?: FilePickerFieldValue | null
  onChange: (file: PickedFile | null) => void
  accept?: string[]
  folderId?: string
  churchId?: string | number
  label?: string
  emptyLabel?: string
  changeLabel?: string
  aspect?: "square" | "video" | "banner"
  disabled?: boolean
  className?: string
}

const ASPECT_CLASS: Record<NonNullable<FilePickerFieldProps["aspect"]>, string> = {
  square: "aspect-square w-32",
  video: "aspect-video w-full max-w-sm",
  banner: "aspect-[3/1] w-full",
}

export function FilePickerField({
  value,
  onChange,
  accept,
  folderId,
  churchId,
  label,
  emptyLabel,
  changeLabel,
  aspect = "banner",
  disabled = false,
  className,
}: FilePickerFieldProps) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)

  const hasValue = !!value
  const isImage = value?.file_extension ? isImageExtension(value.file_extension) : !!value?.url

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      {label && <p className="text-sm font-medium">{label}</p>}

      <div
        className={cn(
          "group relative flex items-center justify-center overflow-hidden rounded-lg border border-dashed bg-muted/30",
          ASPECT_CLASS[aspect]
        )}
      >
        {hasValue && value?.url && isImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value.url} alt={value.name ?? "Archivo seleccionado"} className="h-full w-full object-cover" />
        ) : hasValue ? (
          <div className="flex flex-col items-center gap-1 p-3 text-center">
            <FileExtensionIcon extension={value?.file_extension ?? ""} className="size-6 text-muted-foreground" />
            <p className="max-w-full truncate text-xs font-medium">{value?.name}</p>
            {typeof value?.size === "number" && (
              <p className="text-[11px] text-muted-foreground">{formatFileSize(value.size)}</p>
            )}
          </div>
        ) : (
          <button
            type="button"
            disabled={disabled}
            onClick={() => setOpen(true)}
            className="flex flex-col items-center gap-2 p-4 text-center text-muted-foreground transition-colors hover:text-foreground disabled:pointer-events-none disabled:opacity-50"
          >
            <ImagePlus className="size-6" />
            <span className="text-xs font-medium">{emptyLabel ?? t("file_picker.field.empty_label")}</span>
          </button>
        )}

        {hasValue && !disabled && (
          <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-background/90 p-1.5 opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100">
            <Button type="button" variant="ghost" size="sm" className="h-7 px-2 text-xs" onClick={() => setOpen(true)}>
              {changeLabel ?? t("file_picker.field.change_label")}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-7"
              onClick={() => onChange(null)}
            >
              <X className="size-3.5" />
            </Button>
          </div>
        )}
      </div>

      <FilePickerDialog
        open={open}
        onOpenChange={setOpen}
        onSelect={(file) => onChange(file)}
        accept={accept}
        folderId={folderId}
        churchId={churchId}
        initialSelectedId={value?.id}
      />
    </div>
  )
}
