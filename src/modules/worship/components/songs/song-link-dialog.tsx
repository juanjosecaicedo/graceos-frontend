"use client";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useTranslation } from "@/context/i18n-context";
import { createSongFileNameSchema, createSongLinkSchema } from "../../validations";

interface Props {
  open: boolean;
  isSaving: boolean;
  onClose: () => void;
  onSave: (vals: { name: string; url: string }) => Promise<void>;
  /** Editing an existing file or link instead of adding a link. */
  initial?: { name: string; url: string };
  /** A stored file: only its name can change. */
  nameOnly?: boolean;
}

export function SongLinkDialog({ open, isSaving, onClose, onSave, initial, nameOnly = false }: Props) {
  const { t } = useTranslation();
  const form = useForm<{ name: string; url: string }>({
    resolver: zodResolver(nameOnly ? createSongFileNameSchema(t) : createSongLinkSchema(t)),
    defaultValues: initial ?? { name: "", url: "" },
  });

  const submit = form.handleSubmit(async (vals) => {
    await onSave(vals);
    form.reset(initial ?? { name: "", url: "" });
    onClose();
  });

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t(initial ? "worship.songs.files.rename" : "worship.songs.files.add_link")}</DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <Controller name="name" control={form.control} render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel>{t("worship.songs.files.link_name")}</FieldLabel>
              <Input {...field} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )} />
          {!nameOnly && <Controller name="url" control={form.control} render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel>{t("worship.songs.files.url")}</FieldLabel>
              <Input placeholder={t("worship.songs.files.url_placeholder")} {...field} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )} />}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>{t("worship.common.cancel")}</Button>
            <Button type="submit" disabled={isSaving}>{t("worship.common.save")}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
