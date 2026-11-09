"use client";

import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Download, Copy, Save, QrCode } from "lucide-react";
import { QRSettings } from "@/modules/qr-codes/types";
import { useTranslation } from "@/context/i18n-context";

interface Props {
  qr_code: string;
  qr_type: string;
  qr_settings: QRSettings;
  is_mutating: boolean;
  on_download: () => void;
  on_copy: () => void;
  on_save: () => void;
}

export function QrPreviewPanel({
  qr_code,
  qr_type,
  qr_settings,
  is_mutating,
  on_download,
  on_copy,
  on_save,
}: Props) {
  const { t } = useTranslation();

  return (
    <Card className="lg:col-span-5 border-border/80 shadow-2xs lg:sticky lg:top-20">
      <CardHeader className="border-b border-border/40 pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-semibold">{t("qr-codes.preview.title")}</CardTitle>
          <Badge variant="outline" className="capitalize text-xs bg-muted/50 border-border">
            {t(`qr-codes.types.${qr_type}`) || qr_type}
          </Badge>
        </div>
        <CardDescription className="text-xs text-muted-foreground">
          {t("qr-codes.preview.subtitle")}
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-6 flex flex-col items-center gap-6">
        {qr_code ? (
          <>
            <div className="p-5 bg-white rounded-2xl shadow-xs border border-border flex items-center justify-center">
              <Image
                src={qr_code}
                alt={t("qr-codes.preview.title")}
                width={260}
                height={260}
                unoptimized
                className="max-w-full h-auto object-contain"
                style={{ maxWidth: "260px" }}
              />
            </div>
            <div className="flex gap-2 flex-wrap justify-center w-full">
              <Button onClick={on_download} variant="default" size="sm" className="flex-1">
                <Download data-icon="inline-start" />
                {t("qr-codes.preview.download")}
              </Button>
              <Button onClick={on_copy} variant="outline" size="sm" className="flex-1">
                <Copy data-icon="inline-start" />
                {t("qr-codes.preview.copy")}
              </Button>
              <Button onClick={on_save} variant="outline" size="sm" className="flex-1" disabled={is_mutating}>
                <Save data-icon="inline-start" />
                {t("qr-codes.preview.save")}
              </Button>
            </div>
            <div className="text-center text-xs text-muted-foreground font-mono">
              {qr_settings.size}×{qr_settings.size}px · {t("qr-codes.settings.error_level_label")}: {qr_settings.error_level}
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center py-16 text-center text-muted-foreground">
            <div className="size-16 rounded-2xl bg-muted/50 flex items-center justify-center mb-4">
              <QrCode className="size-8 opacity-40 text-primary" />
            </div>
            <p className="font-semibold text-foreground text-sm">{t("qr-codes.preview.empty_title")}</p>
            <p className="text-xs text-muted-foreground mt-1 max-w-xs">{t("qr-codes.preview.empty_desc")}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

