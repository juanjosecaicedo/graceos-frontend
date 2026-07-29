'use client'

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
import { Loader2, Save } from "lucide-react"
import Image from "next/image"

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
  return (
    <Dialog open={is_open} onOpenChange={on_open_change}>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>{is_editing ? "Actualizar código QR" : "Guardar código QR"}</DialogTitle>
          <DialogDescription>
            {is_editing
              ? "Actualiza el nombre y regenera la imagen del QR."
              : "Asigna un nombre para identificar este código QR."}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {qr_image && (
            <div className="flex justify-center">
              <div className="p-3 bg-white rounded-lg border shadow-xs">
                <Image
                  src={qr_image}
                  alt="Vista previa del QR"
                  width={128}
                  height={128}
                  unoptimized
                  className="w-32 h-32 object-contain"
                />
              </div>
            </div>
          )}

          <div className="flex items-center justify-center gap-2">
            <span className="text-sm text-muted-foreground">Tipo:</span>
            <Badge variant="secondary" className="capitalize">{qr_type}</Badge>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="qr-name">Nombre del código QR</Label>
            <Input
              id="qr-name"
              placeholder="Ej: QR Sitio Web, QR WiFi Iglesia..."
              value={name}
              onChange={(e) => on_name_change(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && name.trim() && on_submit()}
              autoFocus
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => on_open_change(false)}>
            Cancelar
          </Button>
          <Button onClick={on_submit} disabled={!name.trim() || is_submitting}>
            {is_submitting
              ? <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              : <Save className="mr-2 h-4 w-4" />
            }
            {is_editing ? "Actualizar" : "Guardar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
