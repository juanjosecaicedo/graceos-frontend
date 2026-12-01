"use client";

import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { useTranslation } from "@/context/i18n-context";
import { SaveWorshipPositionPayload, WorshipPositionResource } from "../../types";
import { createPositionSchema } from "../../validations";

interface Props {
  open: boolean;
  position: WorshipPositionResource | null;
  isSaving: boolean;
  onClose: () => void;
  onSave: (payload: SaveWorshipPositionPayload) => Promise<void>;
}

export function PositionDialog({ open, position, isSaving, onClose, onSave }: Props) {
  const { t } = useTranslation();
  const form = useForm({
    resolver: zodResolver(createPositionSchema(t)),
    defaultValues: { name: "", group_name: "", leads_worship: false, sort_order: 0 },
  });

  useEffect(() => {
    if (open) {
      const a = position?.attributes;
      form.reset({
        name: a?.name ?? "",
        group_name: a?.group_name ?? "",
        leads_worship: a?.leads_worship ?? false,
        sort_order: a?.sort_order ?? 0,
      });
    }
  }, [open, position, form]);

  const submit = form.handleSubmit(async (vals) => {
    await onSave({
      name: vals.name,
      group_name: vals.group_name?.trim() || null,
      leads_worship: vals.leads_worship,
      sort_order: Number(vals.sort_order ?? 0),
    });
    onClose();
  });

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {t(position ? "worship.positions.edit_title" : "worship.positions.new_title")}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <Controller name="name" control={form.control} render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel>{t("worship.positions.name")}</FieldLabel>
              <Input {...field} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )} />
          <Controller name="group_name" control={form.control} render={({ field }) => (
            <Field>
              <FieldLabel>{t("worship.positions.group_name")}</FieldLabel>
              <Input placeholder={t("worship.positions.group_placeholder")} {...field} value={field.value ?? ""} />
            </Field>
          )} />
          <Controller name="leads_worship" control={form.control} render={({ field }) => (
            <Field orientation="horizontal">
              <FieldLabel>{t("worship.positions.leads_worship")}</FieldLabel>
              <Switch checked={field.value} onCheckedChange={field.onChange} />
            </Field>
          )} />
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>{t("worship.common.cancel")}</Button>
            <Button type="submit" disabled={isSaving}>{t("worship.common.save")}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
