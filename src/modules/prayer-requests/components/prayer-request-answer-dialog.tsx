"use client";

import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { useTranslation } from "@/context/i18n-context";
import { PrayerRequestResource } from "../types";
import { AnswerPrayerRequestFormValues, createAnswerPrayerRequestSchema } from "../validations";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  request: PrayerRequestResource | null;
  isPending: boolean;
  onConfirm: (id: string, answered_note?: string) => Promise<void>;
}

export function PrayerRequestAnswerDialog({ open, onOpenChange, request, isPending, onConfirm }: Props) {
  const { t } = useTranslation();
  const schema = createAnswerPrayerRequestSchema(t);

  const form = useForm<AnswerPrayerRequestFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { answered_note: "" },
  });

  useEffect(() => {
    if (open) form.reset({ answered_note: "" });
  }, [open, form]);

  const handleSubmit = form.handleSubmit(async (values) => {
    if (!request) return;
    await onConfirm(request.id, values.answered_note?.trim() || undefined);
    onOpenChange(false);
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("prayer_requests.answer_dialog.title")}</DialogTitle>
          <DialogDescription>{t("prayer_requests.answer_dialog.description")}</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <FieldGroup>
            <Controller
              control={form.control}
              name="answered_note"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>{t("prayer_requests.answer_dialog.note_label")}</FieldLabel>
                  <Textarea
                    {...field}
                    rows={4}
                    placeholder={t("prayer_requests.answer_dialog.note_placeholder")}
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
          </FieldGroup>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {t("common.cancel")}
            </Button>
            <Button type="submit" disabled={isPending}>
              {t("prayer_requests.answer_dialog.submit")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
