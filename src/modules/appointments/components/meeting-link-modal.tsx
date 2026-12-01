"use client";

import { useMemo, useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, Video } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import { createMeetingLinkSchema, MeetingLinkFormValues } from "@/modules/appointments/validations";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (link: string) => Promise<void>;
  isPending?: boolean;
  initialValue?: string | null;
}

export function MeetingLinkModal({ open, onOpenChange, onConfirm, isPending = false, initialValue = "" }: Props) {
  const { t } = useTranslation();
  const schema = useMemo(() => createMeetingLinkSchema(t), [t]);

  const form = useForm<MeetingLinkFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { meeting_link: initialValue || "" },
  });

  useEffect(() => {
    if (open) form.reset({ meeting_link: initialValue || "" });
  }, [open, initialValue, form]);

  const handleConfirm = form.handleSubmit(async (data) => {
    await onConfirm(data.meeting_link);
    form.reset();
    onOpenChange(false);
  });

  const handleClose = (newOpen: boolean) => {
    if (!newOpen) form.reset();
    onOpenChange(newOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Video className="h-5 w-5 text-primary shrink-0" />
            <span>{t("appointments.actions.meeting_link_title")}</span>
          </DialogTitle>
          <DialogDescription>{t("appointments.actions.meeting_link_description")}</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleConfirm} className="space-y-4 py-2">
          <FieldGroup>
            <Controller
              control={form.control}
              name="meeting_link"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>{t("appointments.actions.meeting_link_label")}</FieldLabel>
                  <Input {...field} id={field.name} placeholder={t("appointments.actions.meeting_link_placeholder")} />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
          </FieldGroup>
          <DialogFooter className="pt-2">
            <Button type="button" variant="outline" onClick={() => handleClose(false)} disabled={isPending}>
              {t("appointments.actions.cancel")}
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {t("appointments.actions.meeting_link_button")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
