'use client'

import { QrCodeResource } from "@/modules/qr-codes/types"
import Image from "next/image"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Download, Pencil, Trash2, Upload, QrCode } from "lucide-react"

interface SavedQrGridProps {
  qr_codes: QrCodeResource[]
  is_loading: boolean
  on_load: (qr: QrCodeResource) => void
  on_edit: (qr: QrCodeResource) => void
  on_delete: (id: string) => void
}

export function SavedQrGrid({ qr_codes, is_loading, on_load, on_edit, on_delete }: SavedQrGridProps) {
  if (is_loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i}>
            <CardHeader className="pb-2">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-32 w-full rounded-md mb-3" />
              <div className="flex gap-2">
                <Skeleton className="h-8 flex-1" />
                <Skeleton className="h-8 w-8" />
                <Skeleton className="h-8 w-8" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  if (qr_codes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
        <QrCode className="h-12 w-12 mb-4 opacity-40" />
        <p className="font-medium">No tienes códigos QR guardados</p>
        <p className="text-sm mt-1">Genera y guarda un código QR para verlo aquí</p>
      </div>
    )
  }

  const handle_download = (qr: QrCodeResource) => {
    if (!qr.attributes.qr_code) return
    const link = document.createElement("a")
    link.href = qr.attributes.qr_code
    link.download = `${qr.attributes.name}.png`
    link.click()
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {qr_codes.map((qr) => (
        <Card key={qr.id} className="group hover:shadow-md transition-shadow">
          <CardHeader className="pb-2">
            <div className="flex items-start justify-between gap-2">
              <CardTitle className="text-sm font-semibold leading-tight line-clamp-2">
                {qr.attributes.name}
              </CardTitle>
              <Badge variant="outline" className="capitalize shrink-0 text-xs">
                {qr.attributes.type}
              </Badge>
            </div>
            <CardDescription className="text-xs">{qr.attributes.created_at}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-center p-2 bg-white rounded-md border">
              {qr.attributes.qr_code ? (
                <Image
                  src={qr.attributes.qr_code}
                  alt={`QR: ${qr.attributes.name}`}
                  width={112}
                  height={112}
                  unoptimized
                  className="w-28 h-28 object-contain"
                />
              ) : (
                <div className="w-28 h-28 flex items-center justify-center text-muted-foreground">
                  <QrCode className="h-12 w-12 opacity-30" />
                </div>
              )}
            </div>

            <div className="flex gap-1.5">
              <Button
                size="sm"
                variant="default"
                className="flex-1 h-8 text-xs"
                onClick={() => on_load(qr)}
                title="Cargar en el editor"
              >
                <Upload className="h-3.5 w-3.5 mr-1" />
                Cargar
              </Button>
              <Button
                size="icon"
                variant="outline"
                className="h-8 w-8"
                onClick={() => on_edit(qr)}
                title="Editar"
              >
                <Pencil className="h-3.5 w-3.5" />
              </Button>
              <Button
                size="icon"
                variant="outline"
                className="h-8 w-8"
                onClick={() => handle_download(qr)}
                title="Descargar"
              >
                <Download className="h-3.5 w-3.5" />
              </Button>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    size="icon"
                    variant="outline"
                    className="h-8 w-8 hover:border-destructive hover:text-destructive"
                    title="Eliminar"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>¿Eliminar código QR?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Esta acción no se puede deshacer. Se eliminará permanentemente el código QR{" "}
                      <strong>&quot;{qr.attributes.name}&quot;</strong>.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                    <AlertDialogAction
                      className="bg-destructive hover:bg-destructive/90"
                      onClick={() => on_delete(qr.id)}
                    >
                      Eliminar
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
