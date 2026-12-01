"use client";

import Image from "next/image";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useTranslation } from "@/context/i18n-context";

interface SaveQrDialogBodyProps {
  qr_image: string;
  qr_type: string;
  name: string;
  on_name_change: (val: string) => void;
  on_enter: () => void;
}

export function SaveQrDialogBody({
  qr_image,
  qr_type,
  name,
  on_name_change,
  on_enter,
}: SaveQrDialogBodyProps) {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col gap-4 py-2">
      {qr_image && (
        <div className="flex justify-center">
          <div className="p-3 bg-white rounded-xl border border-border shadow-2xs">
            <Image
              src={qr_image}
              alt={t("qr-codes.preview.title")}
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
          onKeyDown={(e) => e.key === "Enter" && name.trim() && on_enter()}
          autoFocus
        />
      </div>
    </div>
  );
}

