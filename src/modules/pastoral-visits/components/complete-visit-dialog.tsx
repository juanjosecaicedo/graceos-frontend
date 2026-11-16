"use client";

import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { useTranslation } from "@/context/i18n-context";
import { CompleteVisitFormValues, createCompleteVisitSchema } from "../validations";

export function CompleteVisitDialog({ open, onOpenChange, isPending, onConfirm }: {
  open: boolean; onOpenChange: (o: boolean) => void; isPending: boolean;
  onConfirm: (d: CompleteVisitFormValues) => Promise<void>;
}) {
  const { t } = useTranslation();
  const form = useForm<CompleteVisitFormValues>({
    resolver: zodResolver(createCompleteVisitSchema(t)),
    defaultValues: { outcome: "", notes: "" },
  });

  useEffect(() => { if (open) form.reset({ outcome: "", notes: "" }); }, [open, form]);

  const submit = form.handleSubmit(async (v) => { await onConfirm(v); onOpenChange(false); });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("pastoral_visits.complete_dialog.title")}</DialogTitle>
          <DialogDescription>{t("pastoral_visits.complete_dialog.description")}</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <FieldGroup>
            <Controller control={form.control} name="outcome" render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}><FieldLabel>{t("pastoral_visits.complete_dialog.outcome_label")} *</FieldLabel><Textarea {...field} rows={3} />{fieldState.invalid && <FieldError errors={[fieldState.error]} />}</Field>
            )} />
            <Controller control={form.control} name="notes" render={({ field }) => (
              <Field><FieldLabel>{t("pastoral_visits.complete_dialog.notes_label")}</FieldLabel><Textarea {...field} rows={2} /></Field>
            )} />
          </FieldGroup>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>{t("common.cancel")}</Button>
            <Button type="submit" disabled={isPending}>{t("pastoral_visits.complete_dialog.submit")}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
