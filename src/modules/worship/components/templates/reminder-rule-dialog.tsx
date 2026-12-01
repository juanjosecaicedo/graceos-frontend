"use client";

import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useTranslation } from "@/context/i18n-context";
import { SaveWorshipReminderRulePayload, WorshipReminderRuleResource, WorshipTemplateResource } from "../../types";
import { createReminderRuleSchema } from "../../validations";

interface Props {
  open: boolean; rule: WorshipReminderRuleResource | null; templates: WorshipTemplateResource[];
  isSaving: boolean; onClose: () => void; onSave: (payload: SaveWorshipReminderRulePayload) => Promise<void>;
}

export function ReminderRuleDialog({ open, rule, templates, isSaving, onClose, onSave }: Props) {
  const { t } = useTranslation();
  const form = useForm({
    resolver: zodResolver(createReminderRuleSchema(t)),
    defaultValues: { worship_template_id: "all", days_before: 1, time: "18:00", audience: "pending" as const },
  });

  useEffect(() => {
    if (!open) return;
    const a = rule?.attributes;
    form.reset({
      worship_template_id: a?.worship_template_id ? String(a.worship_template_id) : "all",
      days_before: a?.days_before ?? 1,
      time: a?.time ? a.time.slice(0, 5) : "18:00",
      audience: a?.audience ?? "pending",
    });
  }, [open, rule, form]);

  const submit = form.handleSubmit(async (vals) => {
    const templateId = vals.worship_template_id && vals.worship_template_id !== "all" ? Number(vals.worship_template_id) : null;
    await onSave({ worship_template_id: templateId, days_before: Number(vals.days_before), time: vals.time, audience: vals.audience });
    onClose();
  });

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader><DialogTitle>{t(rule ? "worship.reminders.edit_title" : "worship.reminders.new_title")}</DialogTitle></DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Controller name="days_before" control={form.control} render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel>{t("worship.reminders.days_before")}</FieldLabel>
                <Input type="number" min={0} max={30} {...field} value={String(field.value ?? 0)} />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )} />
            <Controller name="time" control={form.control} render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel>{t("worship.reminders.time")}</FieldLabel>
                <Input type="time" {...field} />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )} />
          </div>
          <Controller name="audience" control={form.control} render={({ field }) => (
            <Field>
              <FieldLabel>{t("worship.reminders.audience")}</FieldLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">{t("worship.reminders.audiences.pending")}</SelectItem>
                  <SelectItem value="everyone">{t("worship.reminders.audiences.everyone")}</SelectItem>
                </SelectContent>
              </Select>
            </Field>
          )} />
          <Controller name="worship_template_id" control={form.control} render={({ field }) => (
            <Field>
              <FieldLabel>{t("worship.reminders.template_scope")}</FieldLabel>
              <Select value={field.value ?? "all"} onValueChange={field.onChange}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t("worship.reminders.all_plans")}</SelectItem>
                  {templates.map((tpl) => <SelectItem key={tpl.id} value={tpl.id}>{tpl.attributes.name}</SelectItem>)}
                </SelectContent>
              </Select>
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
