"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useTranslation } from "@/context/i18n-context";
import { useWorshipPositions, useWorshipTeams } from "../../hooks/useWorshipSettings";
import { SaveWorshipTemplatePayload, WorshipTemplateMoment, WorshipTemplateResource, WorshipTemplateSlot } from "../../types";
import { createTemplateSchema } from "../../validations";
import { TemplateMomentsCard } from "./template-moments-card";
import { TemplateSlotsCard } from "./template-slots-card";

interface Props {
  churchId: number;
  initial?: WorshipTemplateResource;
  isSaving: boolean;
  onCancel: () => void;
  onSubmit: (payload: SaveWorshipTemplatePayload) => Promise<void>;
}

export function TemplateForm({ churchId, initial, isSaving, onCancel, onSubmit }: Props) {
  const { t } = useTranslation();
  const a = initial?.attributes;
  const { data: posData } = useWorshipPositions(churchId);
  const { data: teamsData } = useWorshipTeams(churchId);
  const [moments, setMoments] = useState<WorshipTemplateMoment[]>(() => a?.moments ?? []);
  const [slots, setSlots] = useState<WorshipTemplateSlot[]>(() => a?.slots ?? []);

  const form = useForm({
    resolver: zodResolver(createTemplateSchema(t)),
    defaultValues: { name: a?.name ?? "", plan_title: a?.plan_title ?? "", notes: a?.notes ?? "" },
  });

  const handleSave = form.handleSubmit(async (vals) => {
    await onSubmit({
      name: vals.name,
      plan_title: vals.plan_title?.trim() || null,
      notes: vals.notes?.trim() || null,
      moments: moments.map((m) => ({
        title: m.title,
        description: m.description ?? null,
        duration_minutes: m.duration_minutes ?? null,
      })),
      slots: slots.map((s) => ({
        worship_position_id: s.worship_position_id,
        member_id: s.member_id ?? null,
        worship_team_id: s.worship_team_id ?? null,
      })),
    });
  });

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-3xl">
      <Card>
        <CardHeader><CardTitle className="text-base">{t("worship.templates.form.basics")}</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <Controller name="name" control={form.control} render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel>{t("worship.templates.form.name")}</FieldLabel>
              <Input {...field} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )} />
          <Controller name="plan_title" control={form.control} render={({ field }) => (
            <Field><FieldLabel>{t("worship.templates.form.plan_title")}</FieldLabel><Input {...field} value={field.value ?? ""} /></Field>
          )} />
          <Controller name="notes" control={form.control} render={({ field }) => (
            <Field><FieldLabel>{t("worship.plans.create.notes")}</FieldLabel><Textarea rows={3} {...field} value={field.value ?? ""} /></Field>
          )} />
        </CardContent>
      </Card>
      <TemplateMomentsCard moments={moments} onChange={setMoments} />
      <TemplateSlotsCard
        slots={slots}
        positions={posData?.data ?? []}
        teams={teamsData?.data ?? []}
        onChange={setSlots}
      />
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>{t("worship.common.cancel")}</Button>
        <Button type="submit" disabled={isSaving}>{t("worship.common.save")}</Button>
      </div>
    </form>
  );
}
