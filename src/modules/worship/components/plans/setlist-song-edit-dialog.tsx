"use client";

import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useTranslation } from "@/context/i18n-context";
import { WorshipPlanAssignment, WorshipSetlistItem } from "../../types";
import { sameModeKeys } from "../../utils/chordpro";
import { deduplicatePlanMembers } from "../../utils/members";
import { createSetlistSongEditSchema } from "../../validations";

interface Props {
  open: boolean;
  item: WorshipSetlistItem | null;
  assignments: WorshipPlanAssignment[];
  onClose: () => void;
  onSave: (patch: Partial<WorshipSetlistItem>) => void;
}

export function SetlistSongEditDialog({ open, item, assignments, onClose, onSave }: Props) {
  const { t } = useTranslation();
  const members = deduplicatePlanMembers(assignments);
  const keyOptions = sameModeKeys(item?.default_key ?? item?.key ?? "C");
  const form = useForm({
    resolver: zodResolver(createSetlistSongEditSchema(t)),
    defaultValues: { key: "", duration_minutes: "", lead_member_id: "none", description: "" },
  });

  useEffect(() => {
    if (!open || !item) return;
    form.reset({
      key: item.key ?? item.default_key ?? "",
      duration_minutes: item.duration_minutes ? String(item.duration_minutes) : "",
      lead_member_id: item.lead_member_id ? String(item.lead_member_id) : "none",
      description: item.description ?? "",
    });
  }, [open, item, form]);

  const handleSubmit = form.handleSubmit((vals) => {
    if (!item) return;
    const nextKey = vals.key?.trim() || item.default_key || null;
    const leadId = vals.lead_member_id && vals.lead_member_id !== "none" ? Number(vals.lead_member_id) : null;
    const lead = members.find((m) => m.member_id === leadId);
    onSave({
      key: nextKey,
      key_overridden: Boolean(item.default_key && nextKey && nextKey !== item.default_key),
      duration_minutes: vals.duration_minutes?.trim() ? Number(vals.duration_minutes) : null,
      lead_member_id: leadId,
      lead_name: lead?.full_name ?? null,
      description: vals.description?.trim() || null,
    });
    onClose();
  });

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader><DialogTitle>{t("worship.plans.setlist.edit_song")}</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <Controller name="key" control={form.control} render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel>{t("worship.plans.setlist.song_key")}</FieldLabel>
                <Select value={field.value || ""} onValueChange={field.onChange}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {keyOptions.map((k) => <SelectItem key={k} value={k}>{k}</SelectItem>)}
                  </SelectContent>
                </Select>
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )} />
            <Controller name="duration_minutes" control={form.control} render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel>{t("worship.plans.setlist.duration_minutes")}</FieldLabel>
                <Input type="number" min={1} max={600} {...field} value={field.value ?? ""} />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )} />
          </div>
          <Controller name="lead_member_id" control={form.control} render={({ field }) => (
            <Field>
              <FieldLabel>{t("worship.plans.setlist.lead_optional")}</FieldLabel>
              <Select value={field.value ?? "none"} onValueChange={field.onChange}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">{t("worship.plans.setlist.no_lead")}</SelectItem>
                  {members.map((m) => <SelectItem key={m.member_id} value={String(m.member_id)}>{m.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </Field>
          )} />
          <Controller name="description" control={form.control} render={({ field }) => (
            <Field>
              <FieldLabel>{t("worship.common.description")}</FieldLabel>
              <Textarea rows={2} {...field} value={field.value ?? ""} />
            </Field>
          )} />
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>{t("worship.common.cancel")}</Button>
            <Button type="submit">{t("worship.common.save")}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
