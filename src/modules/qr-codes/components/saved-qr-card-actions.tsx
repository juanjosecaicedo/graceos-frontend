"use client";

import { QrCodeResource } from "@/modules/qr-codes/types";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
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
import { Download, Pencil, Trash2, Upload } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";

interface SavedQrCardActionsProps {
  qr: QrCodeResource;
  on_load: (qr: QrCodeResource) => void;
  on_edit: (qr: QrCodeResource) => void;
  on_delete: (id: string) => void;
  on_download: (qr: QrCodeResource) => void;
}

export function SavedQrCardActions({
  qr,
  on_load,
  on_edit,
  on_delete,
  on_download,
}: SavedQrCardActionsProps) {
  const { t } = useTranslation();

  return (
    <div className="flex gap-1.5 items-center">
      <Button size="sm" variant="default" className="flex-1 h-8 text-xs font-medium" onClick={() => on_load(qr)}>
        <Upload data-icon="inline-start" />
        {t("qr-codes.saved.load")}
      </Button>

      <Tooltip>
        <TooltipTrigger asChild>
          <Button size="icon" variant="outline" className="size-8 shrink-0" onClick={() => on_edit(qr)}>
            <Pencil className="size-3.5" />
          </Button>
        </TooltipTrigger>
        <TooltipContent side="top">{t("qr-codes.saved.edit")}</TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger asChild>
          <Button size="icon" variant="outline" className="size-8 shrink-0" onClick={() => on_download(qr)}>
            <Download className="size-3.5" />
          </Button>
        </TooltipTrigger>
        <TooltipContent side="top">{t("qr-codes.saved.download")}</TooltipContent>
      </Tooltip>

      <AlertDialog>
        <Tooltip>
          <TooltipTrigger asChild>
            <AlertDialogTrigger asChild>
              <Button size="icon" variant="outline" className="size-8 shrink-0 hover:border-destructive/50 hover:text-destructive">
                <Trash2 className="size-3.5 text-destructive/80" />
              </Button>
            </AlertDialogTrigger>
          </TooltipTrigger>
          <TooltipContent side="top">{t("qr-codes.saved.delete")}</TooltipContent>
        </Tooltip>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("qr-codes.saved.delete_confirm_title")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("qr-codes.saved.delete_confirm_desc").replace("{name}", qr.attributes.name)}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("common.cancel") || "Cancelar"}</AlertDialogCancel>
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
  );
}

