"use client";

import { QrCodeResource } from "@/modules/qr-codes/types";
import Image from "next/image";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { QrCode } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import { SavedQrCardActions } from "./saved-qr-card-actions";

interface SavedQrCardProps {
  qr: QrCodeResource;
  on_load: (qr: QrCodeResource) => void;
  on_edit: (qr: QrCodeResource) => void;
  on_delete: (id: string) => void;
  on_download: (qr: QrCodeResource) => void;
}

export function SavedQrCard({
  qr,
  on_load,
  on_edit,
  on_delete,
  on_download,
}: SavedQrCardProps) {
  const { t } = useTranslation();

  return (
    <Card className="group border-border/80 shadow-2xs hover:shadow-xs hover:border-primary/40 transition-all duration-200">
      <CardHeader className="pb-2 border-b border-border/30">
        <div className="flex items-start justify-between gap-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <CardTitle className="text-sm font-bold leading-tight line-clamp-2 cursor-help">
                {qr.attributes.name}
              </CardTitle>
            </TooltipTrigger>
            <TooltipContent side="top" className="text-xs font-medium">
              {qr.attributes.name}
            </TooltipContent>
          </Tooltip>

          <Badge variant="outline" className="capitalize shrink-0 text-[10px] bg-muted/50 border-border">
            {t(`qr-codes.types.${qr.attributes.type}`) || qr.attributes.type}
          </Badge>
        </div>
        {qr.attributes.created_at && (
          <CardDescription className="text-[11px]">
            {qr.attributes.created_at}
          </CardDescription>
        )}
      </CardHeader>
      <CardContent className="pt-3 flex flex-col gap-3">
        <div className="flex justify-center p-3 bg-white rounded-xl border border-border/60 shadow-2xs">
          {qr.attributes.qr_code ? (
            <Image
              src={qr.attributes.qr_code}
              alt={`QR: ${qr.attributes.name}`}
              width={112}
              height={112}
              unoptimized
              className="size-28 object-contain"
            />
          ) : (
            <div className="size-28 flex items-center justify-center text-muted-foreground">
              <QrCode className="size-12 opacity-30" />
            </div>
          )}
        </div>

        <SavedQrCardActions
          qr={qr}
          on_load={on_load}
          on_edit={on_edit}
          on_delete={on_delete}
          on_download={on_download}
        />
      </CardContent>
    </Card>
  );
}

