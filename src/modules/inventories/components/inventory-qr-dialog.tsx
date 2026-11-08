"use client";

import React, { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Download, Printer, QrCode as QrCodeIcon } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import { InventoryResource } from "../types";
import { InventoryQrPrintTag } from "./inventory-qr-print-tag";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  inventory: InventoryResource;
}

export function InventoryQrDialog({ open, onOpenChange, inventory }: Props) {
  const { t, locale } = useTranslation();
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const printRef = useRef<HTMLDivElement>(null);

  const attributes = inventory.attributes;
  const churchName = attributes.church?.data?.attributes?.name || t("inventories.qr_dialog.default_church");

  useEffect(() => {
    if (open && typeof window !== "undefined") {
      const url = `${window.location.origin}/${locale}/inventory/${inventory.id}`;
      QRCode.toDataURL(url, {
        width: 280, margin: 2, color: { dark: "#09090b", light: "#ffffff" },
      })
        .then((dataUri) => setQrDataUrl(dataUri))
        .catch((err) => console.error("Error generating QR:", err));
    }
  }, [open, inventory.id, locale]);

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
            <QrCodeIcon className="size-4 text-primary" aria-hidden="true" />
            {t("inventories.qr_dialog.title")}
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            {t("inventories.qr_dialog.description")}
          </DialogDescription>
        </DialogHeader>

        <div className="py-3 flex justify-center">
          <InventoryQrPrintTag ref={printRef} churchName={churchName} attributes={attributes} qrDataUrl={qrDataUrl} t={t} />
        </div>

        <DialogFooter className="flex sm:justify-between items-center pt-2 border-t gap-2">
          <Button variant="outline" size="sm" onClick={handleDownload} disabled={!qrDataUrl} className="gap-1.5 text-xs">
            <Download className="size-3.5" aria-hidden="true" />{t("inventories.qr_dialog.download")}
          </Button>
          <Button size="sm" onClick={handlePrint} className="gap-1.5 text-xs">
            <Printer className="size-3.5" aria-hidden="true" />{t("inventories.qr_dialog.print")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
