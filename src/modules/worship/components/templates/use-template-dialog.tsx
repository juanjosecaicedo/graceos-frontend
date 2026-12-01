"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useTranslation } from "@/context/i18n-context";
import { useWorshipPlanSources } from "../../hooks/useWorshipPlans";
import { useWorshipTemplateMutations } from "../../hooks/useWorshipTemplateMutations";
import { WorshipTemplatePlanResponse, WorshipTemplateResource } from "../../types";
import { formatWorshipDateTime } from "../../utils/date";
import { TemplatePlanResultDialog } from "../plans/template-plan-result-dialog";

interface Props {
  template: WorshipTemplateResource | null;
  churchId: number;
  onClose: () => void;
}

export function UseTemplateDialog({ template, churchId, onClose }: Props) {
  const { t, locale } = useTranslation();
  const [sourceIdx, setSourceIdx] = useState("");
  const [result, setResult] = useState<WorshipTemplatePlanResponse | null>(null);
  const { data } = useWorshipPlanSources(churchId, undefined, undefined, Boolean(template));
  const { createPlanFromTemplate } = useWorshipTemplateMutations(churchId);
  const sources = data?.data ?? [];

  const handleConfirm = async () => {
    if (!template || !sourceIdx) return;
    const src = sources[Number(sourceIdx)];
    if (!src) return;
    const res = await createPlanFromTemplate.mutateAsync({
      templateId: template.id,
      payload: {
        event_id: src.type === "event" ? src.event_id : undefined,
        service_id: src.type === "service" ? src.service_id : undefined,
        date: src.type === "service" ? src.date : undefined,
      },
    });
    setSourceIdx("");
    onClose();
    setResult(res);
  };

  return (
    <>
      <Dialog open={Boolean(template)} onOpenChange={(o) => !o && onClose()}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("worship.templates.use.title", { name: template?.attributes.name ?? "" })}</DialogTitle>
          </DialogHeader>
          <Select value={sourceIdx} onValueChange={setSourceIdx}>
            <SelectTrigger>
              <SelectValue placeholder={t("worship.plans.create.source_placeholder")} />
            </SelectTrigger>
            <SelectContent>
              {sources.map((s, idx) => (
                <SelectItem key={idx} value={String(idx)}>
                  {s.title} · {formatWorshipDateTime(s.starts_at, locale)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <DialogFooter>
            <Button variant="outline" onClick={onClose}>{t("worship.common.cancel")}</Button>
            <Button onClick={handleConfirm} disabled={!sourceIdx || createPlanFromTemplate.isPending}>
              {t("worship.templates.actions.use")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <TemplatePlanResultDialog result={result} onClose={() => setResult(null)} />
    </>
  );
}
