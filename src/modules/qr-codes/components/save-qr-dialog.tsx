"use client"

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Spinner } from "@/components/ui/spinner"
import { Save } from "lucide-react"
import Image from "next/image"
import { useTranslation } from "@/context/i18n-context"

interface SaveQrDialogProps {
  is_open: boolean
  on_open_change: (open: boolean) => void
  qr_image: string
  qr_type: string
  name: string
  on_name_change: (name: string) => void
  on_submit: () => void
  is_editing: boolean
  is_submitting: boolean
}

export function SaveQrDialog({
  is_open,
  on_open_change,
  qr_image,
  qr_type,
  name,
  on_name_change,
  on_submit,
  is_editing,
  is_submitting,
}: SaveQrDialogProps) {
  const { t } = useTranslation()

  return (
    <Dialog open={is_open} onOpenChange={on_open_change}>
      <DialogContent className="sm:max-w-[420px]">
        <DialogHeader>
          <DialogTitle>
            {is_editing ? t("qr-codes.dialog.update_title") : t("qr-codes.dialog.save_title")}
          </DialogTitle>
          <DialogDescription>
            {is_editing ? t("qr-codes.dialog.update_desc") : t("qr-codes.dialog.save_desc")}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4 py-2">
          {qr_image && (
            <div className="flex justify-center">
              <div className="p-3 bg-white rounded-xl border border-border shadow-2xs">
                <Image
                  src={qr_image}
                  alt="Vista previa del QR"
                  width={128}
                  height={128}
                  unoptimized
                  className="size-32 object-contain"
                />
              </div>
            </div>
          )}

          <div className="flex items-center justify-center gap-2">
            <span className="text-xs text-muted-foreground">{t("qr-codes.type_label")}:</span>
            <Badge variant="secondary" className="capitalize text-xs">
              {t(`qr-codes.types.${qr_type}`) || qr_type}
            </Badge>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="qr-name">{t("qr-codes.dialog.name_label")}</Label>
            <Input
              id="qr-name"
              placeholder={t("qr-codes.dialog.name_placeholder")}
              value={name}
              onChange={(e) => on_name_change(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && name.trim() && on_submit()}
              autoFocus
            />
          </div>
        </div>

        <DialogFooter className="pt-2">
          <Button variant="outline" onClick={() => on_open_change(false)}>
            {t("qr-codes.dialog.cancel")}
          </Button>
          <Button onClick={on_submit} disabled={!name.trim() || is_submitting}>
            {is_submitting ? (
              <>
                <Spinner data-icon="inline-start" />
                {t("qr-codes.dialog.saving")}
              </>
            ) : (
              <>
                <Save data-icon="inline-start" />
                {is_editing ? t("qr-codes.dialog.update") : t("qr-codes.dialog.save")}
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
