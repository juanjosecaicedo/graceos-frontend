"use client";

import React, { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Download, Printer, QrCode as QrCodeIcon, Tag } from "lucide-react";
import { InventoryResource } from "../types";

interface InventoryQrDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  inventory: InventoryResource;
}

export function InventoryQrDialog({
  open,
  onOpenChange,
  inventory,
}: InventoryQrDialogProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const printRef = useRef<HTMLDivElement>(null);

  const attributes = inventory.attributes;
  const churchName = attributes.church?.data?.attributes?.name || "GraceOS Church";

  useEffect(() => {
    if (open && typeof window !== "undefined") {
      const url = `${window.location.origin}/inventory/${inventory.id}`;
      QRCode.toDataURL(url, {
        width: 280,
        margin: 2,
        color: {
          dark: "#09090b",
          light: "#ffffff",
        },
      })
        .then((dataUri) => setQrDataUrl(dataUri))
        .catch((err) => console.error("Error generating QR:", err));
    }
  }, [open, inventory.id]);

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    if (!qrDataUrl) return;
    const a = document.createElement("a");
    a.href = qrDataUrl;
    a.download = `QR_${attributes.code}_${attributes.name.replace(/\s+/g, "_")}.png`;
    a.click();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md p-6">
        <DialogHeader className="pb-2 border-b">
          <DialogTitle className="text-base font-semibold flex items-center gap-2">
            <QrCodeIcon className="size-4 text-primary" />
            Etiqueta QR para Equipo Físico
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Imprime y adhiere esta etiqueta en el equipo para acceso y registro rápido de mantenimientos desde dispositivos móviles.
          </DialogDescription>
        </DialogHeader>

        {/* Printable Physical Tag Card */}
        <div className="py-3 flex justify-center">
          <div
            ref={printRef}
            className="w-72 bg-white text-zinc-900 border-2 border-dashed border-zinc-300 rounded-xl p-4 shadow-sm flex flex-col items-center text-center space-y-2 select-none"
          >
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">
              <Tag className="size-3 text-primary" />
              <span>{churchName}</span>
            </div>

            <div className="bg-white p-2 rounded-lg border border-zinc-200">
              {qrDataUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={qrDataUrl}
                  alt={`QR ${attributes.name}`}
                  className="size-44 object-contain"
                />
              ) : (
                <div className="size-44 flex items-center justify-center text-xs text-zinc-400">
                  Generando QR...
                </div>
              )}
            </div>

            <div className="space-y-0.5">
              <p className="font-mono text-sm font-bold tracking-tight text-zinc-900">
                {attributes.code}
              </p>
              <p className="text-xs font-semibold text-zinc-800 line-clamp-1 max-w-[240px]">
                {attributes.name}
              </p>
              <p className="text-[11px] text-zinc-500">
                {attributes.location}
              </p>
            </div>

            <div className="pt-1 text-[9px] text-zinc-400 font-mono">
              Escanear para bitácora y mantenimiento
            </div>
          </div>
        </div>

        <DialogFooter className="flex sm:justify-between items-center pt-2 border-t gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleDownload}
            disabled={!qrDataUrl}
            className="gap-1.5 text-xs"
          >
            <Download className="size-3.5" />
            Descargar Imagen
          </Button>

          <Button
            variant="default"
            size="sm"
            onClick={handlePrint}
            disabled={!qrDataUrl}
            className="gap-1.5 text-xs"
          >
            <Printer className="size-3.5" />
            Imprimir Etiqueta
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
