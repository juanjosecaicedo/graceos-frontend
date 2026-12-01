"use client";

import { useState } from "react";
import { addDays, format } from "date-fns";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useTranslation } from "@/context/i18n-context";
import { useWorshipPlanSources } from "../../hooks/useWorshipPlans";
import { useWorshipTemplateMutations } from "../../hooks/useWorshipTemplateMutations";
import { WorshipTemplatePlanResponse, WorshipTemplateResource } from "../../types";
import { formatWorshipDateTime } from "../../utils/date";
import { createUseTemplateSchema } from "../../validations";
import { TemplatePlanResultDialog } from "../plans/template-plan-result-dialog";

interface Props { template: WorshipTemplateResource | null; churchId: number; onClose: () => void; }

export function UseTemplateDialog({ template, churchId, onClose }: Props) {
  const { t, locale } = useTranslation();
  const [from, setFrom] = useState(() => format(new Date(), "yyyy-MM-dd"));
  const [to, setTo] = useState(() => format(addDays(new Date(), 60), "yyyy-MM-dd"));
  const [result, setResult] = useState<WorshipTemplatePlanResponse | null>(null);
  const { data, isLoading } = useWorshipPlanSources(churchId, from || undefined, to || undefined, Boolean(template));
  const { createPlanFromTemplate } = useWorshipTemplateMutations(churchId);
  const sources = data?.data ?? [];
  const form = useForm({
    resolver: zodResolver(createUseTemplateSchema(t)),
    defaultValues: { source_idx: "" },
  });

  const handleClose = () => {
    form.reset({ source_idx: "" });
    onClose();
  };

  const handleConfirm = form.handleSubmit(async (vals) => {
    if (!template) return;
    const src = sources[Number(vals.source_idx)];
    if (!src) return;
    const res = await createPlanFromTemplate.mutateAsync({
      templateId: template.id,
      payload: {
        event_id: src.type === "event" ? src.event_id : undefined,
        service_id: src.type === "service" ? src.service_id : undefined,
        date: src.type === "service" ? src.date : undefined,
      },
    });
    handleClose();
    setResult(res);
  });

  return (
    <>
      <Dialog open={Boolean(template)} onOpenChange={(o) => !o && handleClose()}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("worship.templates.use.title", { name: template?.attributes.name ?? "" })}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleConfirm} className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Input type="date" aria-label={t("worship.plans.filters.from")} value={from} onChange={(e) => { setFrom(e.target.value); form.setValue("source_idx", ""); }} className="w-[160px]" />
              <Input type="date" aria-label={t("worship.plans.filters.to")} value={to} min={from || undefined} onChange={(e) => { setTo(e.target.value); form.setValue("source_idx", ""); }} className="w-[160px]" />
            </div>
            <Controller name="source_idx" control={form.control} render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel>{t("worship.plans.create.source")}</FieldLabel>
                <Select value={field.value} onValueChange={field.onChange} disabled={isLoading || sources.length === 0}>
                  <SelectTrigger>
                    <SelectValue placeholder={isLoading ? t("worship.plans.create.loading_sources") : t("worship.plans.create.source_placeholder")} />
                  </SelectTrigger>
                  <SelectContent>
                    {sources.map((s, idx) => (
                      <SelectItem key={idx} value={String(idx)}>{s.title} · {formatWorshipDateTime(s.starts_at, locale)}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {!isLoading && sources.length === 0 && <p className="text-xs text-muted-foreground">{t("worship.plans.create.no_sources")}</p>}
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )} />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={handleClose}>{t("worship.common.cancel")}</Button>
              <Button type="submit" disabled={sources.length === 0 || createPlanFromTemplate.isPending}>{t("worship.templates.actions.use")}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      <TemplatePlanResultDialog result={result} onClose={() => setResult(null)} />
    </>
  );
}
