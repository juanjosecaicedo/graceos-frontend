"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import ChurchMultiSelect from "@/components/form/church-multi-select-field";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { TriangleAlert } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import { useFilePrivacy } from "../../hooks/useFilePrivacy";

interface FilePrivacyDialogProps {
  open: boolean;
  fileId: number | null;
  onOpenChange: (open: boolean) => void;
  onSaved?: () => void;
}

export function FilePrivacyDialog({
  open,
  fileId,
  onOpenChange,
  onSaved,
}: FilePrivacyDialogProps) {
  const { t } = useTranslation();
  const { form, initialChurchIds, loading, error, onSubmit } = useFilePrivacy(
    open,
    fileId,
    onOpenChange,
    onSaved
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{t("storage_manager.file_privacy_title")}</DialogTitle>
          <DialogDescription>{t("storage_manager.file_privacy_desc")}</DialogDescription>
        </DialogHeader>

        {error && (
          <Alert variant="destructive">
            <TriangleAlert className="size-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <form className="flex flex-col gap-4" onSubmit={form.handleSubmit(onSubmit)}>
          <ChurchMultiSelect
            form={form}
            name="churchIds"
            label={t("storage_manager.privacy")}
            placeholder={t("storage_manager.select_churches")}
            emptyMessage={t("storage_manager.no_churches")}
            defaultValue={initialChurchIds}
            onSelectAction={(vals) => form.setValue("churchIds", vals)}
          />

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
              {t("storage_manager.cancel")}
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? t("storage_manager.saving") : t("storage_manager.save")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
