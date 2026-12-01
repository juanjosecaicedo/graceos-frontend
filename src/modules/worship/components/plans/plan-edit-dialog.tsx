"use client";

import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useTranslation } from "@/context/i18n-context";
import { createPlanDetailsSchema } from "../../validations";

interface Props {
  open: boolean;
  title: string;
  notes: string | null;
  isSaving: boolean;
  onClose: () => void;
  onSave: (values: { title: string; notes?: string | null }) => void;
}

export function PlanEditDialog({ open, title, notes, isSaving, onClose, onSave }: Props) {
  const { t } = useTranslation();
  const schema = createPlanDetailsSchema(t);
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: { title, notes: notes ?? "" },
  });

  useEffect(() => {
    if (open) form.reset({ title, notes: notes ?? "" });
  }, [open, title, notes, form]);

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("worship.plans.edit.title")}</DialogTitle>
        </DialogHeader>
        <form
          onSubmit={form.handleSubmit((vals) =>
            onSave({ title: vals.title, notes: vals.notes?.trim() || null }),
          )}
          className="space-y-4"
        >
          <Controller
            name="title"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel>{t("worship.plans.columns.title")}</FieldLabel>
                <Input {...field} />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
          <Controller
            name="notes"
            control={form.control}
            render={({ field }) => (
              <Field>
                <FieldLabel>{t("worship.plans.create.notes")}</FieldLabel>
                <Textarea rows={4} {...field} value={field.value ?? ""} />
              </Field>
            )}
          />
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              {t("worship.common.cancel")}
            </Button>
            <Button type="submit" disabled={isSaving}>
              {t("worship.common.save")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
