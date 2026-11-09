"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Save } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import { SaveQrDialogBody } from "./save-qr-dialog-body";

interface SaveQrDialogProps {
  is_open: boolean;
  on_open_change: (open: boolean) => void;
  qr_image: string;
  qr_type: string;
  name: string;
  on_name_change: (name: string) => void;
  on_submit: () => void;
  is_editing: boolean;
  is_submitting: boolean;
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
  const { t } = useTranslation();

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

        <SaveQrDialogBody
          qr_image={qr_image}
          qr_type={qr_type}
          name={name}
          on_name_change={on_name_change}
          on_enter={on_submit}
        />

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
  );
}
