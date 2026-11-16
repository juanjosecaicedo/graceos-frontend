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
import { useTranslation } from "@/context/i18n-context";
import { CreateReadingPlanDayData } from "../types";
import { ReadingPlanDayFormValues, createReadingPlanDaySchema } from "../validations";

export function ReadingPlanDayDialog({ nextDayNumber, isPending, onSubmit }: {
  nextDayNumber: number; isPending: boolean; onSubmit: (d: CreateReadingPlanDayData) => Promise<void>;
}) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  const form = useForm<ReadingPlanDayFormValues>({
    resolver: zodResolver(createReadingPlanDaySchema(t)),
    defaultValues: { day_number: nextDayNumber, title: "", scripture_reference: "", devotional_content: "", reflection_question: "" },
  });

  const handleSubmit = form.handleSubmit(async (v) => {
    await onSubmit(v);
    setOpen(false);
    form.reset({ day_number: nextDayNumber + 1, title: "", scripture_reference: "", devotional_content: "", reflection_question: "" });
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button size="sm"><Plus className="h-4 w-4 mr-1" />{t("reading_plans.days.add_button")}</Button></DialogTrigger>
      <DialogContent className="sm:max-w-[500px] max-h-[85vh] overflow-y-auto">
        <DialogHeader><DialogTitle>{t("reading_plans.days.dialog_title")}</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <FieldGroup>
            <Controller control={form.control} name="day_number" render={({ field }) => (
              <Field><FieldLabel>{t("reading_plans.days.day_number_label")} *</FieldLabel><Input type="number" min={1} value={field.value} onChange={(e) => field.onChange(Number(e.target.value))} /></Field>
            )} />
            <Controller control={form.control} name="title" render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}><FieldLabel>{t("reading_plans.days.title_label")} *</FieldLabel><Input {...field} />{fieldState.invalid && <FieldError errors={[fieldState.error]} />}</Field>
            )} />
            <Controller control={form.control} name="scripture_reference" render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}><FieldLabel>{t("reading_plans.days.scripture_label")} *</FieldLabel><Input {...field} placeholder="Juan 3:16-21" />{fieldState.invalid && <FieldError errors={[fieldState.error]} />}</Field>
            )} />
            <Controller control={form.control} name="devotional_content" render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}><FieldLabel>{t("reading_plans.days.content_label")} *</FieldLabel><Textarea {...field} rows={4} />{fieldState.invalid && <FieldError errors={[fieldState.error]} />}</Field>
            )} />
            <Controller control={form.control} name="reflection_question" render={({ field }) => (
              <Field><FieldLabel>{t("reading_plans.days.reflection_label")}</FieldLabel><Input {...field} /></Field>
            )} />
          </FieldGroup>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>{t("common.cancel")}</Button>
            <Button type="submit" disabled={isPending}>{t("reading_plans.days.submit")}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
