"use client";

import { QrCodeResource } from "@/modules/qr-codes/types";
import Image from "next/image";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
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
} from "@/components/ui/alert-dialog";
import { Download, Pencil, Trash2, Upload, QrCode } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";

interface SavedQrGridProps {
  qr_codes: QrCodeResource[];
  is_loading: boolean;
  on_load: (qr: QrCodeResource) => void;
  on_edit: (qr: QrCodeResource) => void;
  on_delete: (id: string) => void;
}

export function SavedQrGrid({
  qr_codes,
  is_loading,
  on_load,
  on_edit,
  on_delete,
}: SavedQrGridProps) {
  const { t } = useTranslation();

  if (is_loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i} className="border-border/80 shadow-2xs">
            <CardHeader className="pb-2 flex flex-col gap-1.5">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <Skeleton className="h-32 w-full rounded-lg" />
              <div className="flex gap-2">
                <Skeleton className="h-8 flex-1 rounded-lg" />
                <Skeleton className="size-8 rounded-lg" />
                <Skeleton className="size-8 rounded-lg" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (qr_codes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center text-muted-foreground bg-muted/20 border border-dashed border-border rounded-xl">
        <div className="size-12 rounded-full bg-muted flex items-center justify-center mb-3">
          <QrCode className="size-6 opacity-50" />
        </div>
        <p className="font-semibold text-foreground text-sm">
          {t("qr-codes.saved.empty_title")}
        </p>
        <p className="text-xs text-muted-foreground mt-0.5">
          {t("qr-codes.saved.empty_desc")}
        </p>
      </div>
    );
  }

  const handle_download = (qr: QrCodeResource) => {
    if (!qr.attributes.qr_code) return;
    const link = document.createElement("a");
    link.href = qr.attributes.qr_code;
    link.download = `${qr.attributes.name}.png`;
    link.click();
  };

  return (
    <TooltipProvider>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {qr_codes.map((qr) => (
          <Card
            key={qr.id}
            className="group border-border/80 shadow-2xs hover:shadow-xs hover:border-primary/40 transition-all duration-200"
          >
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

                <Badge
                  variant="outline"
                  className="capitalize shrink-0 text-[10px] bg-muted/50 border-border"
                >
                  {t(`qr-codes.types.${qr.attributes.type}`) ||
                    qr.attributes.type}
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

              <div className="flex gap-1.5 items-center">
                <Button
                  size="sm"
                  variant="default"
                  className="flex-1 h-8 text-xs font-medium"
                  onClick={() => on_load(qr)}
                >
                  <Upload data-icon="inline-start" />
                  {t("qr-codes.saved.load")}
                </Button>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      size="icon"
                      variant="outline"
                      className="size-8 shrink-0"
                      onClick={() => on_edit(qr)}
                    >
                      <Pencil className="size-3.5" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="top">
                    {t("qr-codes.saved.edit")}
                  </TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      size="icon"
                      variant="outline"
                      className="size-8 shrink-0"
                      onClick={() => handle_download(qr)}
                    >
                      <Download className="size-3.5" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="top">
                    {t("qr-codes.saved.download")}
                  </TooltipContent>
                </Tooltip>

                <AlertDialog>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <AlertDialogTrigger asChild>
                        <Button
                          size="icon"
                          variant="outline"
                          className="size-8 shrink-0 hover:border-destructive/50 hover:text-destructive"
                        >
                          <Trash2 className="size-3.5 text-destructive/80" />
                        </Button>
                      </AlertDialogTrigger>
                    </TooltipTrigger>
                    <TooltipContent side="top">
                      {t("qr-codes.saved.delete")}
                    </TooltipContent>
                  </Tooltip>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>
                        {t("qr-codes.saved.delete_confirm_title")}
                      </AlertDialogTitle>
                      <AlertDialogDescription>
                        {t("qr-codes.saved.delete_confirm_desc").replace(
                          "{name}",
                          qr.attributes.name,
                        )}
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>
                        {t("common.cancel") || "Cancelar"}
                      </AlertDialogCancel>
                      <AlertDialogAction
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        onClick={() => on_delete(qr.id)}
                      >
                        {t("qr-codes.saved.delete")}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </TooltipProvider>
  );
}
