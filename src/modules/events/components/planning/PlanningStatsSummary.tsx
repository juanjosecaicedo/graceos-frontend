"use client";

import { useTranslation } from "@/context/i18n-context";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, CheckCircle2, Layers, Sparkles } from "lucide-react";
import { cn } from "cn";

interface Props {
  summary: {
    total_events: number;
    draft_events: number;
    active_events: number;
    conflicts_count: number;
  };
}

export function PlanningStatsSummary({ summary }: Props) {
  const { t } = useTranslation();

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
      <div className="p-3.5 rounded-xl border border-border/80 bg-card/60 backdrop-blur-xs flex flex-col gap-1 shadow-2xs">
        <span className="text-[11px] font-mono font-medium text-muted-foreground uppercase tracking-wider">
          {t("planning.kpi.total_events")}
        </span>
        <div className="flex items-baseline justify-between">
          <span className="text-2xl font-bold font-mono text-foreground">{summary.total_events}</span>
          <Layers className="size-4 text-muted-foreground/60" />
        </div>
      </div>

      <div className="p-3.5 rounded-xl border border-amber-500/30 bg-amber-500/5 flex flex-col gap-1 shadow-2xs">
        <span className="text-[11px] font-mono font-medium text-amber-600 dark:text-amber-400 uppercase tracking-wider">
          {t("planning.kpi.draft_events")}
        </span>
        <div className="flex items-baseline justify-between">
          <span className="text-2xl font-bold font-mono text-amber-600 dark:text-amber-400">{summary.draft_events}</span>
          <Sparkles className="size-4 text-amber-500" />
        </div>
      </div>

      <div className="p-3.5 rounded-xl border border-blue-500/30 bg-blue-500/5 flex flex-col gap-1 shadow-2xs">
        <span className="text-[11px] font-mono font-medium text-blue-600 dark:text-blue-400 uppercase tracking-wider">
          {t("planning.kpi.active_events")}
        </span>
        <div className="flex items-baseline justify-between">
          <span className="text-2xl font-bold font-mono text-blue-600 dark:text-blue-400">{summary.active_events}</span>
          <CheckCircle2 className="size-4 text-blue-500" />
        </div>
      </div>

      <div
        className={cn(
          "p-3.5 rounded-xl border flex flex-col gap-1 shadow-2xs transition-colors",
          summary.conflicts_count > 0
            ? "border-rose-500/40 bg-rose-500/10 text-rose-600 dark:text-rose-400"
            : "border-border/80 bg-card/60 text-muted-foreground"
        )}
      >
        <span className="text-[11px] font-mono font-medium uppercase tracking-wider flex items-center gap-1.5">
          {summary.conflicts_count > 0 && <AlertTriangle className="size-3.5 animate-pulse" />}
          {t("planning.kpi.conflicts")}
        </span>
        <div className="flex items-baseline justify-between">
          <span className="text-2xl font-bold font-mono">{summary.conflicts_count}</span>
          {summary.conflicts_count > 0 ? (
            <Badge variant="destructive" className="text-[10px] px-1.5 py-0 uppercase">
              {t("planning.kpi.alert")}
            </Badge>
          ) : (
            <span className="text-xs font-mono text-emerald-600 dark:text-emerald-400 font-medium">
              {t("planning.kpi.no_conflicts")}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
