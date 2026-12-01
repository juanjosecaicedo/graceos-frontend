"use client";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldError } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useTranslation } from "@/context/i18n-context";
import { WorshipPositionResource, WorshipTeamResource, WorshipTemplateSlot } from "../../types";
import { createTemplateSlotSchema } from "../../validations";

interface Props {
  slots: WorshipTemplateSlot[];
  positions: WorshipPositionResource[];
  teams: WorshipTeamResource[];
  onChange: (next: WorshipTemplateSlot[]) => void;
}

export function TemplateSlotsCard({ slots, positions, teams, onChange }: Props) {
  const { t } = useTranslation();
  const slotForm = useForm({
    resolver: zodResolver(createTemplateSlotSchema(t)),
    defaultValues: { worship_position_id: "", member_id: "none" },
  });

  const members = teams.flatMap((team) =>
    team.attributes.members.map((m) => ({
      key: `${team.id}:${m.member_id}`,
      teamId: Number(team.id),
      memberId: m.member_id,
      label: `${m.full_name} · ${team.attributes.name}`,
      name: m.full_name,
    })),
  );

  const add = slotForm.handleSubmit((vals) => {
    const pos = positions.find((p) => p.id === vals.worship_position_id);
    if (!pos) return;
    const mem = members.find((m) => m.key === vals.member_id);
    onChange([
      ...slots,
      {
        worship_position_id: Number(pos.id),
        position_name: pos.attributes.name,
        member_id: mem?.memberId ?? null,
        full_name: mem?.name ?? null,
        worship_team_id: mem?.teamId ?? null,
      },
    ]);
    slotForm.reset({ worship_position_id: "", member_id: "none" });
  });

  return (
    <Card>
      <CardHeader><CardTitle className="text-base">{t("worship.templates.form.slots")}</CardTitle></CardHeader>
      <CardContent className="space-y-3">
        {slots.map((s, idx) => (
          <div key={idx} className="flex items-center justify-between rounded-lg border p-2.5 text-sm">
            <span>{s.position_name ?? `#${s.worship_position_id}`}{s.full_name ? ` · ${s.full_name}` : ""}</span>
            <Button type="button" size="icon" variant="ghost" onClick={() => onChange(slots.filter((_, i) => i !== idx))} aria-label={t("worship.common.delete")}>
              <Trash2 className="size-4 text-destructive" />
            </Button>
          </div>
        ))}
        <div className="flex flex-wrap items-start gap-2">
          <Controller name="worship_position_id" control={slotForm.control} render={({ field, fieldState }) => (
            <Field className="w-[190px]" data-invalid={fieldState.invalid}>
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger><SelectValue placeholder={t("worship.plans.team.position_placeholder")} /></SelectTrigger>
                <SelectContent>{positions.map((p) => <SelectItem key={p.id} value={p.id}>{p.attributes.name}</SelectItem>)}</SelectContent>
              </Select>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )} />
          <Controller name="member_id" control={slotForm.control} render={({ field }) => (
            <Field className="flex-1 min-w-[200px]">
              <Select value={field.value ?? "none"} onValueChange={field.onChange}>
                <SelectTrigger><SelectValue placeholder={t("worship.templates.form.member_optional")} /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">{t("worship.templates.form.no_member")}</SelectItem>
                  {members.map((m) => <SelectItem key={m.key} value={m.key}>{m.label}</SelectItem>)}
                </SelectContent>
              </Select>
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
