"use client"

import { useState } from "react"
import { LibraryBig, UploadCloud } from "lucide-react"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { useSettings } from "@/context/settings-context"
import { useTranslation } from "@/context/i18n-context"
import { resolveAcceptedExtensions } from "./extension-groups"
import { FilePickerGrid } from "./file-picker-grid"
import { FilePickerUploader } from "./file-picker-uploader"
import type { PickedFile } from "./types"

export interface FilePickerDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSelect: (file: PickedFile) => void
  /** Restricts both browsing and uploads, e.g. ["image/*"] or [".pdf", ".docx"]. */
  accept?: string[]
  /** Upload destination folder. Falls back to the `media_gallery_folder` app setting. */
  folderId?: string
  /** Owner church for uploads. When omitted, the uploader asks the user to pick one. */
  churchId?: string | number
  /** Currently assigned file id, highlighted when the library loads. */
  initialSelectedId?: number
  title?: string
  description?: string
  multipleUpload?: boolean
}

export function FilePickerDialog({
  open,
  onOpenChange,
  onSelect,
  accept,
  folderId,
  churchId,
  initialSelectedId,
  title,
  description,
  multipleUpload = false,
}: FilePickerDialogProps) {
  const { t } = useTranslation()
  const { get } = useSettings()
  const settingsFolderId = get<string>("media_gallery_folder")
  const effectiveFolderId = folderId ?? settingsFolderId ?? undefined

  const acceptedExtensions = resolveAcceptedExtensions(accept)

  const [tab, setTab] = useState<"library" | "upload">("library")
  const [selected, setSelected] = useState<PickedFile | null>(null)
  const [refreshToken, setRefreshToken] = useState(0)

  // Resets the dialog's local state whenever it closes, without an effect
  // (React's documented pattern for state that must follow a prop change).
  const [wasOpen, setWasOpen] = useState(open)
  if (open !== wasOpen) {
    setWasOpen(open)
    if (!open) {
      setTab("library")
      setSelected(null)
      setRefreshToken(0)
    }
  }

  const handleConfirm = (file: PickedFile) => {
    onSelect(file)
    onOpenChange(false)
  }

  const handleUploaded = (file: PickedFile) => {
    setSelected(file)
    setRefreshToken((n) => n + 1)
    setTab("library")
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex h-[85vh] max-h-[720px] flex-col sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>{title ?? t("file_picker.title")}</DialogTitle>
          <DialogDescription>{description ?? t("file_picker.description")}</DialogDescription>
        </DialogHeader>

        <Tabs value={tab} onValueChange={(v) => setTab(v as "library" | "upload")} className="flex min-h-0 flex-1 flex-col gap-3">
          <TabsList>
            <TabsTrigger value="library">
              <LibraryBig className="size-4" />
              {t("file_picker.tabs.library")}
            </TabsTrigger>
            <TabsTrigger value="upload">
              <UploadCloud className="size-4" />
              {t("file_picker.tabs.upload")}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="library" className="flex min-h-0 flex-1 flex-col">
            <FilePickerGrid
              acceptedExtensions={acceptedExtensions}
              folderId={effectiveFolderId}
              selectedId={selected?.id ?? initialSelectedId ?? null}
              onSelectedChange={setSelected}
              onConfirm={handleConfirm}
              refreshToken={refreshToken}
            />
          </TabsContent>

          <TabsContent value="upload" className="min-h-0 flex-1 overflow-y-auto">
            <FilePickerUploader
              folderId={effectiveFolderId}
              churchId={churchId}
              acceptedExtensions={acceptedExtensions}
              multiple={multipleUpload}
              onUploaded={handleUploaded}
            />
          </TabsContent>
        </Tabs>

        <DialogFooter className="items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">
            {selected ? t("file_picker.footer.selected", { name: selected.name }) : t("file_picker.footer.none_selected")}
          </p>
          <div className="flex gap-2">
            <DialogClose asChild>
              <Button variant="outline">{t("file_picker.footer.cancel")}</Button>
            </DialogClose>
            <Button disabled={!selected} onClick={() => selected && handleConfirm(selected)}>
              {t("file_picker.footer.confirm")}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
