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
import { WorshipPlanAssignment } from "../../types";
import { deduplicatePlanMembers } from "../../utils/members";
import { createMomentSchema } from "../../validations";

export interface MomentDraft {
  title: string; description?: string | null; duration_minutes?: number | null;
  lead_member_id?: number | null; lead_name?: string | null;
}

interface Props {
  open: boolean; initial?: MomentDraft | null; assignments: WorshipPlanAssignment[];
  onClose: () => void; onSave: (draft: MomentDraft) => void;
}

export function SetlistMomentDialog({ open, initial, assignments, onClose, onSave }: Props) {
  const { t } = useTranslation();
  const members = deduplicatePlanMembers(assignments);
  const form = useForm({
    resolver: zodResolver(createMomentSchema(t)),
    defaultValues: { title: "", description: "", duration_minutes: "" as string | number, lead_member_id: "none" },
  });

  useEffect(() => {
    if (!open) return;
    form.reset({
      title: initial?.title ?? "",
      description: initial?.description ?? "",
      duration_minutes: initial?.duration_minutes ?? "",
      lead_member_id: initial?.lead_member_id ? String(initial.lead_member_id) : "none",
    });
  }, [open, initial, form]);

  const handleSubmit = form.handleSubmit((vals) => {
    const leadId = vals.lead_member_id && vals.lead_member_id !== "none" ? Number(vals.lead_member_id) : null;
    const lead = members.find((m) => m.member_id === leadId);
    onSave({
      title: vals.title,
      description: vals.description?.trim() || null,
      duration_minutes: vals.duration_minutes ? Number(vals.duration_minutes) : null,
      lead_member_id: leadId,
      lead_name: lead?.full_name ?? null,
    });
    onClose();
  });

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader><DialogTitle>{t(initial ? "worship.plans.setlist.edit_moment" : "worship.plans.setlist.add_moment")}</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Controller name="title" control={form.control} render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel>{t("worship.plans.setlist.moment_title")}</FieldLabel>
              <Input {...field} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )} />
          <Controller name="description" control={form.control} render={({ field }) => (
            <Field><FieldLabel>{t("worship.common.description")}</FieldLabel><Textarea rows={2} {...field} value={field.value ?? ""} /></Field>
          )} />
          <Controller name="duration_minutes" control={form.control} render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel>{t("worship.plans.setlist.duration_minutes")}</FieldLabel>
              <Input type="number" min={1} max={600} {...field} value={String(field.value ?? "")} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )} />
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
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>{t("worship.common.cancel")}</Button>
            <Button type="submit">{t("worship.common.save")}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
