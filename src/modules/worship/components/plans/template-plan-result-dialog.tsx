"use client";

import Link from "next/link";
import { AlertTriangle, CheckCircle2, UserX } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useTranslation } from "@/context/i18n-context";
import { WorshipTemplatePlanResponse } from "../../types";

interface Props {
  result: WorshipTemplatePlanResponse | null;
  onClose: () => void;
}

export function TemplatePlanResultDialog({ result, onClose }: Props) {
  const { t, locale } = useTranslation();
  if (!result) return null;

  const { data: plan, meta } = result;
  const scheduled = plan.attributes.assignments?.length ?? 0;

  return (
    <Dialog open={Boolean(result)} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{t("worship.templates.result.title")}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 text-sm">
          <p className="flex items-center gap-2 font-medium text-primary">
            <CheckCircle2 className="size-4" />
            {t("worship.templates.result.scheduled", { count: scheduled })}
          </p>
          {meta.skipped.length > 0 && (
            <div className="space-y-1 rounded-lg border border-destructive/30 bg-destructive/5 p-3">
              <p className="flex items-center gap-1.5 font-medium text-destructive">
                <UserX className="size-4" />
                {t("worship.templates.result.skipped")}
              </p>
              {meta.skipped.map((s, idx) => (
                <p key={idx} className="text-xs text-muted-foreground">
                  {s.full_name} ({s.position_name}): {s.reason}
                </p>
              ))}
            </div>
          )}
          {meta.warnings.length > 0 && (
            <div className="space-y-1 rounded-lg border bg-muted/50 p-3">
              <p className="flex items-center gap-1.5 font-medium">
                <AlertTriangle className="size-4" />
                {t("worship.templates.result.warnings")}
              </p>
              {meta.warnings.map((w, idx) => {
                const details = (w.conflicts ?? [])
                  .map((c) => c.detail || c.type)
                  .filter(Boolean)
                  .join(" · ");
                return (
                  <p key={idx} className="text-xs text-muted-foreground">
                    {w.full_name} ({w.position_name}){details ? `: ${details}` : ""}
                  </p>
                );
              })}
            </div>
          )}
          {meta.open_positions.length > 0 && (
            <div className="space-y-1 rounded-lg border p-3">
              <p className="font-medium">{t("worship.templates.result.open_positions")}</p>
              <p className="text-xs text-muted-foreground">
                {meta.open_positions.map((p) => p.position_name).join(", ")}
              </p>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            {t("worship.common.close")}
          </Button>
          <Button asChild>
            <Link href={`/${locale}/worship/plans/${plan.id}`}>
              {t("worship.templates.result.open_plan")}
            </Link>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
