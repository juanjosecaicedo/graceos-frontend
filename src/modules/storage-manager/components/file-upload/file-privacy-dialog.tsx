"use client";

import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useForm } from "react-hook-form";
import ChurchMultiSelect from "@/components/form/church-multi-select-field";
import { filesApi } from "@/modules/storage-manager/api/files";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { TriangleAlert } from "lucide-react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "@/context/i18n-context";

interface FilePrivacyDialogProps {
  open: boolean;
  fileId: number | null;
  onOpenChange: (open: boolean) => void;
  onSaved?: () => void;
}

interface PrivacyForm {
  churchIds: number[];
}

const formSchema = z.object({
  churchIds: z.array(z.number(), {
    message: "Debe seleccionar al menos una iglesia",
  }),
});

export function FilePrivacyDialog({
  open,
  fileId,
  onOpenChange,
  onSaved,
}: FilePrivacyDialogProps) {
  const { t } = useTranslation();
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { churchIds: [] },
  });
  const [initialChurchIds, setInitialChurchIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      if (!open || !fileId) {
        setInitialChurchIds([]);
        form.reset({ churchIds: [] });
        return;
      }
      setError(null);
      setLoading(true);
      try {
        const ids = await filesApi.getVisibility(fileId);
        if (mounted) {
          form.reset({ churchIds: ids });
          setInitialChurchIds(ids);
        }
      } catch (e) {
        if (mounted)
          setError(
            e instanceof Error
              ? e.message
              : "No se pudo cargar la privacidad del archivo",
          );
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, fileId]);

  const onSubmit = async (values: PrivacyForm) => {
    if (!fileId) return;
    setError(null);
    setLoading(true);
    try {
      await filesApi.setVisibility(fileId, values.churchIds || []);
      onSaved?.();
      onOpenChange(false);
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "No se pudo guardar la privacidad",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{t("storage_manager.file_privacy_title")}</DialogTitle>
          <DialogDescription>
            {t("storage_manager.file_privacy_desc")}
          </DialogDescription>
        </DialogHeader>

        {error && (
          <Alert variant="destructive">
            <TriangleAlert className="size-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <form
          className="flex flex-col gap-4"
          onSubmit={form.handleSubmit(onSubmit)}
        >
          <ChurchMultiSelect
            form={form}
            name="churchIds"
            label={t("storage_manager.privacy")}
            placeholder="Seleccione iglesias"
            emptyMessage="No hay iglesias"
            defaultValue={initialChurchIds}
            onSelectAction={(vals) => form.setValue("churchIds", vals)}
          />

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              {t("storage_manager.cancel")}
            </Button>
            <Button type="submit" disabled={loading}>
              {loading
                ? t("storage_manager.saving")
                : t("storage_manager.save")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
