"use client";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useTranslation } from "@/context/i18n-context";
import { WorshipTemplateMoment } from "../../types";
import { createTemplateMomentSchema } from "../../validations";

interface Props {
  moments: WorshipTemplateMoment[];
  onChange: (next: WorshipTemplateMoment[]) => void;
}

export function TemplateMomentsCard({ moments, onChange }: Props) {
  const { t } = useTranslation();
  const momentForm = useForm({
    resolver: zodResolver(createTemplateMomentSchema(t)),
    defaultValues: { title: "", duration_minutes: "" },
  });

  const move = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= moments.length) return;
    const copy = [...moments];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    onChange(copy);
  };

  const add = momentForm.handleSubmit((vals) => {
    onChange([
      ...moments,
      { title: vals.title.trim(), duration_minutes: vals.duration_minutes?.trim() ? Number(vals.duration_minutes) : null },
    ]);
    momentForm.reset({ title: "", duration_minutes: "" });
  });

  return (
    <Card>
      <CardHeader><CardTitle className="text-base">{t("worship.templates.form.moments")}</CardTitle></CardHeader>
      <CardContent className="space-y-3">
        {moments.map((m, idx) => (
          <div key={idx} className="flex items-center justify-between rounded-lg border p-2.5 text-sm">
            <span>
              {idx + 1}. {m.title}
              {m.duration_minutes ? ` · ${t("worship.plans.setlist.minutes_short", { minutes: m.duration_minutes })}` : ""}
            </span>
            <div className="flex gap-1">
              <Button type="button" size="icon" variant="ghost" disabled={idx === 0} onClick={() => move(idx, -1)} aria-label={t("worship.common.move_up")}><ArrowUp className="size-4" /></Button>
              <Button type="button" size="icon" variant="ghost" disabled={idx === moments.length - 1} onClick={() => move(idx, 1)} aria-label={t("worship.common.move_down")}><ArrowDown className="size-4" /></Button>
              <Button type="button" size="icon" variant="ghost" onClick={() => onChange(moments.filter((_, i) => i !== idx))} aria-label={t("worship.common.delete")}><Trash2 className="size-4 text-destructive" /></Button>
            </div>
          </div>
        ))}
        <div className="flex flex-wrap items-start gap-2">
          <Controller name="title" control={momentForm.control} render={({ field, fieldState }) => (
            <Field className="flex-1 min-w-[180px]" data-invalid={fieldState.invalid}>
              <Input placeholder={t("worship.plans.setlist.moment_title")} {...field} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )} />
          <Controller name="duration_minutes" control={momentForm.control} render={({ field, fieldState }) => (
            <Field className="w-[100px]" data-invalid={fieldState.invalid}>
              <Input type="number" min={1} max={600} placeholder={t("worship.plans.setlist.minutes_placeholder")} {...field} value={field.value ?? ""} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )} />
          <Button type="button" variant="outline" onClick={() => void add()}>
            <Plus className="mr-1 size-4" />{t("worship.common.add")}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
