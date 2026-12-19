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
import { AnswerPrayerRequestData, PrayerRequestResource } from "../types";
import { PrayerRequestAnswerTestimonyFields } from "./prayer-request-answer-testimony-fields";
import { AnswerPrayerRequestFormValues, createAnswerPrayerRequestSchema } from "../validations";

const EMPTY: AnswerPrayerRequestFormValues = {
  answered_note: "",
  share_as_testimony: false,
  testimony_anonymous: false,
};

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  request: PrayerRequestResource | null;
  isPending: boolean;
  onConfirm: (id: string, data: AnswerPrayerRequestData) => Promise<void>;
}

export function PrayerRequestAnswerDialog({ open, onOpenChange, request, isPending, onConfirm }: Props) {
  const { t } = useTranslation();
  const schema = createAnswerPrayerRequestSchema(t);

  const form = useForm<AnswerPrayerRequestFormValues>({
    resolver: zodResolver(schema),
    defaultValues: EMPTY,
  });

  useEffect(() => {
    if (open) form.reset(EMPTY);
  }, [open, form]);

  const handleSubmit = form.handleSubmit(async (values) => {
    if (!request) return;
    await onConfirm(request.id, { ...values, answered_note: values.answered_note?.trim() || undefined });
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
          <PrayerRequestAnswerTestimonyFields control={form.control} />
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
