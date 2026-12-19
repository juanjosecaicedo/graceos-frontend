"use client";

import { useEffect, useMemo } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { useTranslation } from "@/context/i18n-context";
import {
  createModerationReasonSchema,
  type ModerationActionMode,
  type ModerationReasonFormValues,
} from "../validations/moderation";

interface Props {
  mode: ModerationActionMode | null;
  isPending: boolean;
  onClose: () => void;
  onConfirm: (reason?: string) => Promise<void>;
}

export function VerseModerationDialog({ mode, isPending, onClose, onConfirm }: Props) {
  const { t } = useTranslation();
  const schema = useMemo(
    () => createModerationReasonSchema(t("daily_verse.moderation.reason_max")),
    [t],
  );

  const form = useForm<ModerationReasonFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { reason: "" },
  });

  useEffect(() => {
    if (!mode) form.reset({ reason: "" });
  }, [mode, form]);

  const handleSubmit = form.handleSubmit(async (values) => {
    const trimmed = values.reason?.trim() || undefined;
    await onConfirm(trimmed);
    onClose();
  });

  const isDeleteVerse = mode === "delete_verse";

  return (
    <Dialog open={mode !== null} onOpenChange={(open) => !open && !isPending && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {isDeleteVerse
              ? t("daily_verse.moderation.delete_verse_title")
              : t("daily_verse.moderation.remove_video_title")}
          </DialogTitle>
          <DialogDescription>
            {isDeleteVerse
              ? t("daily_verse.moderation.delete_verse_description")
              : t("daily_verse.moderation.remove_video_description")}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Controller
            control={form.control}
            name="reason"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="moderation-reason">
                  {t("daily_verse.moderation.reason_label")}
                </FieldLabel>
                <Textarea
                  {...field}
                  id="moderation-reason"
                  rows={3}
                  disabled={isPending}
                  placeholder={t("daily_verse.moderation.reason_placeholder")}
                />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />

          <DialogFooter>
            <Button type="button" variant="outline" disabled={isPending} onClick={onClose}>
              {t("common.cancel")}
            </Button>
            <Button type="submit" variant="destructive" disabled={isPending}>
              {isDeleteVerse
                ? t("daily_verse.moderation.delete_verse_confirm")
                : t("daily_verse.moderation.remove_video_confirm")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
