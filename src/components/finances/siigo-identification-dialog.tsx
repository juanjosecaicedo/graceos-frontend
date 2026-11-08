"use client";

import { useEffect } from "react";
import { z } from "zod";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { useTranslation } from "@/context/i18n-context";

interface SiigoIdentificationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultIdentification?: string;
  isPending?: boolean;
  mode: "customer" | "supplier";
  onConfirm: (identification: string) => Promise<void>;
}

export function SiigoIdentificationDialog({
  open,
  onOpenChange,
  defaultIdentification = "",
  isPending = false,
  mode,
  onConfirm,
}: SiigoIdentificationDialogProps) {
  const { t } = useTranslation();

  const schema = z.object({
    identification: z
      .string()
      .trim()
      .min(3, t("settings.finance.siigo_identification_required")),
  });

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { identification: defaultIdentification },
  });

  useEffect(() => {
    if (open) form.reset({ identification: defaultIdentification });
  }, [open, defaultIdentification, form]);

  const handleSubmit = form.handleSubmit(async (values) => {
    await onConfirm(values.identification);
    onOpenChange(false);
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t("settings.finance.siigo_send_dialog_title")}</DialogTitle>
          <DialogDescription>
            {t(
              mode === "customer"
                ? "settings.finance.siigo_customer_id_desc"
                : "settings.finance.siigo_supplier_id_desc",
            )}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Controller
            control={form.control}
            name="identification"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>
                  {t("settings.finance.siigo_identification_label")}
                </FieldLabel>
                <Input id={field.name} {...field} aria-invalid={fieldState.invalid} />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {t("settings.finance.siigo_cancel")}
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending
                ? t("settings.finance.siigo_loading")
                : t("settings.finance.siigo_confirm_send")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}