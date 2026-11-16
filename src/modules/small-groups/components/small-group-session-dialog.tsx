"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { useTranslation } from "@/context/i18n-context";
import { CreateSmallGroupSessionData, SmallGroupMemberSummary } from "../types";
import { SmallGroupSessionFormValues, createSmallGroupSessionSchema } from "../validations";

export function SmallGroupSessionDialog({ members, isPending, onSubmit }: {
  members: SmallGroupMemberSummary[]; isPending: boolean; onSubmit: (d: CreateSmallGroupSessionData) => Promise<void>;
}) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const activeMembers = members.filter((m) => m.status === "active");
  const [presentIds, setPresentIds] = useState<number[]>(() => activeMembers.map((m) => m.member_id));

  const form = useForm<SmallGroupSessionFormValues>({
    resolver: zodResolver(createSmallGroupSessionSchema(t)),
    defaultValues: { date: new Date().toISOString().slice(0, 10), topic: "", notes: "", visitors_count: 0 },
  });

  const toggleMember = (id: number) =>
    setPresentIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const handleSubmit = form.handleSubmit(async (v) => {
    await onSubmit({
      ...v,
      attendances: activeMembers.map((m) => ({ member_id: m.member_id, present: presentIds.includes(m.member_id) })),
    });
    setOpen(false);
    form.reset({ date: new Date().toISOString().slice(0, 10), topic: "", notes: "", visitors_count: 0 });
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button size="sm"><Plus className="h-4 w-4 mr-1" />{t("small_groups.sessions.new_button")}</Button></DialogTrigger>
      <DialogContent className="sm:max-w-[480px] max-h-[85vh] overflow-y-auto">
        <DialogHeader><DialogTitle>{t("small_groups.sessions.dialog_title")}</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <FieldGroup>
            <Controller control={form.control} name="date" render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}><FieldLabel>{t("small_groups.sessions.date_label")} *</FieldLabel><Input type="date" {...field} />{fieldState.invalid && <FieldError errors={[fieldState.error]} />}</Field>
            )} />
            <Controller control={form.control} name="topic" render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}><FieldLabel>{t("small_groups.sessions.topic_label")} *</FieldLabel><Input {...field} />{fieldState.invalid && <FieldError errors={[fieldState.error]} />}</Field>
            )} />
            <Controller control={form.control} name="visitors_count" render={({ field }) => (
              <Field><FieldLabel>{t("small_groups.sessions.visitors_label")}</FieldLabel><Input type="number" min={0} value={field.value} onChange={(e) => field.onChange(Number(e.target.value))} /></Field>
            )} />
            <Controller control={form.control} name="notes" render={({ field }) => (
              <Field><FieldLabel>{t("small_groups.sessions.notes_label")}</FieldLabel><Textarea {...field} rows={2} /></Field>
            )} />
          </FieldGroup>
          {activeMembers.length > 0 && (
            <div className="space-y-2 border-t pt-3">
              <p className="text-xs font-medium">{t("small_groups.sessions.attendance_label")}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-40 overflow-y-auto">
                {activeMembers.map((m) => (
                  <label key={m.member_id} className="flex items-center gap-2 text-xs cursor-pointer">
                    <Checkbox checked={presentIds.includes(m.member_id)} onCheckedChange={() => toggleMember(m.member_id)} />
                    <span>{m.full_name || `#${m.member_id}`}</span>
                  </label>
                ))}
              </div>
            </div>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>{t("common.cancel")}</Button>
            <Button type="submit" disabled={isPending}>{t("small_groups.sessions.submit")}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
