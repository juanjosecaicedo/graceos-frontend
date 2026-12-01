"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useTranslation } from "@/context/i18n-context";
import { useWorshipChurch } from "../../hooks/useWorshipChurch";
import { useWorshipPlanSources } from "../../hooks/useWorshipPlans";
import { useWorshipPlanMutations } from "../../hooks/useWorshipPlanMutations";
import { useWorshipTemplates } from "../../hooks/useWorshipTemplates";
import { useWorshipTemplateMutations } from "../../hooks/useWorshipTemplateMutations";
import { WorshipTemplatePlanResponse } from "../../types";
import { formatWorshipDateTime } from "../../utils/date";
import { createPlanSourceSchema } from "../../validations";
import { WorshipChurchBar } from "../shared/worship-church-bar";
import { TemplatePlanResultDialog } from "./template-plan-result-dialog";

export function PlanCreateForm() {
  const { t, locale } = useTranslation();
  const router = useRouter();
  const { churches, activeChurchId, setActiveChurchId } = useWorshipChurch();
  const { data: sourcesData, isLoading } = useWorshipPlanSources(activeChurchId);
  const { data: templatesData } = useWorshipTemplates(activeChurchId);
  const { createPlan } = useWorshipPlanMutations();
  const { createPlanFromTemplate } = useWorshipTemplateMutations(activeChurchId);
  const [result, setResult] = useState<WorshipTemplatePlanResponse | null>(null);
  const sources = sourcesData?.data ?? [];
  const templates = templatesData?.data ?? [];
  const form = useForm({
    resolver: zodResolver(createPlanSourceSchema(t)),
    defaultValues: { source_key: "", template_id: "none", title: "", notes: "" },
  });

  const onSubmit = form.handleSubmit(async (v) => {
    const src = sources[Number(v.source_key)];
    if (!src) return;
    const base = {
      event_id: src.type === "event" ? src.event_id : undefined,
      service_id: src.type === "service" ? src.service_id : undefined,
      date: src.type === "service" ? src.date : undefined,
      title: v.title?.trim() || undefined,
      notes: v.notes?.trim() || undefined,
    };
    if (v.template_id && v.template_id !== "none") {
      setResult(await createPlanFromTemplate.mutateAsync({ templateId: v.template_id, payload: base }));
      return;
    }
    const created = await createPlan.mutateAsync({ church_id: activeChurchId, ...base });
    router.push(`/${locale}/worship/plans/${created.data.id}`);
  });

  return (
    <div className="space-y-5 max-w-2xl">
      <WorshipChurchBar churches={churches} activeChurchId={activeChurchId} onSelectChurch={setActiveChurchId} />
      <Card>
        <CardHeader><CardTitle>{t("worship.plans.create.title")}</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="space-y-4">
            <Controller name="source_key" control={form.control} render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel>{t("worship.plans.create.source")}</FieldLabel>
                <Select value={field.value} onValueChange={field.onChange} disabled={isLoading}>
                  <SelectTrigger><SelectValue placeholder={t("worship.plans.create.source_placeholder")} /></SelectTrigger>
                  <SelectContent>{sources.map((s, i) => <SelectItem key={i} value={String(i)}>{s.title} · {formatWorshipDateTime(s.starts_at, locale)}</SelectItem>)}</SelectContent>
                </Select>
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )} />
            <Controller name="template_id" control={form.control} render={({ field }) => (
              <Field><FieldLabel>{t("worship.plans.create.template_optional")}</FieldLabel>
                <Select value={field.value ?? "none"} onValueChange={field.onChange}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">{t("worship.plans.create.no_template")}</SelectItem>
                    {templates.map((tpl) => <SelectItem key={tpl.id} value={tpl.id}>{tpl.attributes.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </Field>
            )} />
            <Controller name="title" control={form.control} render={({ field }) => (<Field><FieldLabel>{t("worship.plans.create.custom_title")}</FieldLabel><Input {...field} value={field.value ?? ""} /></Field>)} />
            <Controller name="notes" control={form.control} render={({ field }) => (<Field><FieldLabel>{t("worship.plans.create.notes")}</FieldLabel><Textarea rows={3} {...field} value={field.value ?? ""} /></Field>)} />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => router.back()}>{t("worship.common.cancel")}</Button>
              <Button type="submit" disabled={createPlan.isPending || createPlanFromTemplate.isPending || sources.length === 0}>{t("worship.plans.actions.create")}</Button>
            </div>
          </form>
        </CardContent>
      </Card>
      <TemplatePlanResultDialog result={result} onClose={() => { setResult(null); router.push(`/${locale}/worship`); }} />
    </div>
  );
}
