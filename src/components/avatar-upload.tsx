"use client"

import { useState } from "react"
import { Camera, UserIcon, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { FilePickerDialog } from "@/components/file-picker/file-picker-dialog"
import type { PickedFile } from "@/components/file-picker/types"
import { cn } from "@/lib/utils"
import { useTranslation } from "@/context/i18n-context"

export interface AvatarUploadProps {
  /** Currently selected file or image URL */
  value?: PickedFile | string | null
  /** Default avatar URL when no file is selected */
  defaultAvatar?: string
  /** Callback when a file is selected (or removed when null) */
  onFileChange?: (file: PickedFile | null) => void
  /** Callback when a file is selected from dialog */
  onSelect?: (file: PickedFile) => void
  /** Target folder ID for media gallery upload */
  folderId?: string
  /** Owner church ID for media gallery upload */
  churchId?: string | number
  /** Accepted file extensions or mimetypes */
  accept?: string[]
  /** Component header title */
  title?: string
  /** Description/specifications text */
  description?: string
  /** Main upload button text */
  buttonText?: string
  /** Show Upload button */
  showUploadButton?: boolean
  /** Dialog title override */
  dialogTitle?: string
  /** Dialog description override */
  dialogDescription?: string
  /** Size variant for avatar circle */
  size?: "sm" | "md" | "lg"
  /** Additional container className */
  className?: string
  /** Disabled state */
  disabled?: boolean
}

const AVATAR_SIZE_CLASSES: Record<NonNullable<AvatarUploadProps["size"]>, string> = {
  sm: "h-16 w-16",
  md: "h-20 w-20",
  lg: "h-24 w-24",
}

const CAMERA_BADGE_CLASSES: Record<NonNullable<AvatarUploadProps["size"]>, { badge: string; icon: string }> = {
  sm: { badge: "size-6 -bottom-0.5 -end-0.5", icon: "size-3" },
  md: { badge: "size-7 -bottom-1 -end-1", icon: "size-3.5" },
  lg: { badge: "size-8 -bottom-1 -end-1", icon: "size-4" },
}

export function AvatarUpload({
  value,
  defaultAvatar,
  onFileChange,
  onSelect,
  folderId,
  churchId,
  accept = ["image/*"],
  title = "avatar_upload.change_avatar",
  description = "JPG, PNG or GIF. Max size 2MB.",
  buttonText = "avatar_upload.upload_new",
  showUploadButton = false,
  dialogTitle,
  dialogDescription,
  size = "lg",
  className,
  disabled = false,
}: AvatarUploadProps) {
  const [internalFile, setInternalFile] = useState<PickedFile | null>(null)
  const [open, setOpen] = useState(false)
  const { t } = useTranslation()

  // Resolve preview URL and selected file ID
  let previewUrl: string | undefined = undefined
  let currentFileId: number | undefined = undefined

  if (value) {
    if (typeof value === "string") {
      previewUrl = value
    } else {
      previewUrl = value.url
      currentFileId = value.id
    }
  } else if (internalFile) {
    previewUrl = internalFile.url
    currentFileId = internalFile.id
  } else if (defaultAvatar) {
    previewUrl = defaultAvatar
  }

  const hasFile = !!(value || internalFile)

  const handleSelect = (file: PickedFile) => {
    setInternalFile(file)
    onSelect?.(file)
    onFileChange?.(file)
  }

  const handleRemove = () => {
    setInternalFile(null)
    onFileChange?.(null)
  }

  const avatarSize = AVATAR_SIZE_CLASSES[size]
  const badgeConfig = CAMERA_BADGE_CLASSES[size]

  return (
    <div className={cn("flex items-center gap-5", className)}>
      {/* Left: Avatar Circle with Camera Overlay */}
      <div className="relative shrink-0">
        <button
          type="button"
          disabled={disabled}
          onClick={() => setOpen(true)}
          className={cn(
            "group relative flex items-center justify-center overflow-hidden rounded-full border border-border bg-muted/40 transition-all hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
            avatarSize
          )}
          aria-label={t(title)}
        >
          {previewUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={previewUrl} alt="Avatar" className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-muted">
              <UserIcon className="size-8 text-muted-foreground" />
            </div>
          )}
        </button>

        {/* Blue Camera Icon Badge */}
        <button
          type="button"
          disabled={disabled}
          onClick={() => setOpen(true)}
          className={cn(
            "absolute z-10 flex items-center justify-center rounded-full border-2 border-background bg-blue-600 text-white shadow-sm transition-transform hover:scale-105 active:scale-95 disabled:pointer-events-none disabled:opacity-50 dark:bg-blue-600",
            badgeConfig.badge
          )}
          aria-label={t(buttonText)}
        >
          <Camera className={badgeConfig.icon} />
        </button>
      </div>

      {/* Right: Header, Subtitle & Action Button */}
      <div className="flex flex-col items-start gap-1.5 text-left">
        <h4 className="text-base font-semibold leading-tight text-foreground">{t(title)}</h4>
        <p className="text-xs text-muted-foreground">{description}</p>

        <div className="mt-1 flex items-center gap-2">
          {showUploadButton && (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={disabled}
              onClick={() => setOpen(true)}
              className="h-8 rounded-md bg-muted/70 px-3.5 text-xs font-medium text-foreground hover:bg-muted"
            >
              {t(buttonText)}
            </Button>
          )}

          {hasFile && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={disabled}
              onClick={handleRemove}
              className="h-8 px-2 text-xs text-muted-foreground hover:text-destructive"
              title="Remove selected avatar"
            >
              <X className="mr-1 size-3.5" />
              {t("common.remove")}
            </Button>
          )}
        </div>
      </div>

      {/* FilePickerDialog */}
      <FilePickerDialog
        open={open}
        onOpenChange={setOpen}
        onSelect={handleSelect}
        accept={accept}
        folderId={folderId}
        churchId={churchId}
        initialSelectedId={currentFileId}
        title={dialogTitle}
        description={dialogDescription}
      />
    </div>
  )
}

export default AvatarUpload

