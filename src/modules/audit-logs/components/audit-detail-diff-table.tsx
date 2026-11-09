"use client";

import { useTranslation } from "@/context/i18n-context";

interface Props {
  beforeObj: Record<string, unknown> | null;
  afterObj: Record<string, unknown> | null;
  keysSet: Set<string>;
}

export function AuditDetailDiffTable({ beforeObj, afterObj, keysSet }: Props) {
  const { t } = useTranslation();

  return (
    <div className="rounded-xl border border-border/80 overflow-hidden bg-card">
      <div className="grid grid-cols-12 bg-muted/50 p-2.5 text-xs font-semibold border-b border-border text-muted-foreground">
        <div className="col-span-4 sm:col-span-3">{t("audit_logs.detail.diff_field") || "Campo"}</div>
        <div className="col-span-4 sm:col-span-4 text-rose-600 dark:text-rose-400">{t("audit_logs.detail.diff_before") || "Antes (Before)"}</div>
        <div className="col-span-4 sm:col-span-5 text-emerald-600 dark:text-emerald-400">{t("audit_logs.detail.diff_after") || "Después (After)"}</div>
      </div>
      <div className="divide-y divide-border/60 max-h-[500px] overflow-y-auto">
        {Array.from(keysSet).map((key) => {
          const valBefore = beforeObj ? beforeObj[key] : undefined;
          const valAfter = afterObj ? afterObj[key] : undefined;
          const isChanged = JSON.stringify(valBefore) !== JSON.stringify(valAfter);

          return (
            <div
              key={key}
              className={`grid grid-cols-12 p-2.5 text-xs transition-colors ${
                isChanged ? "bg-amber-500/5 hover:bg-amber-500/10" : "hover:bg-muted/30"
              }`}
            >
              <div className="col-span-4 sm:col-span-3 font-mono font-medium text-foreground truncate pr-2">
                {key}
              </div>
              <div className="col-span-4 sm:col-span-4 font-mono text-rose-600 dark:text-rose-400 bg-rose-500/10 p-1.5 rounded border border-rose-500/20 break-all">
                {valBefore !== undefined ? JSON.stringify(valBefore) : "—"}
              </div>
              <div className="col-span-4 sm:col-span-5 font-mono text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 p-1.5 rounded border border-emerald-500/20 break-all">
                {valAfter !== undefined ? JSON.stringify(valAfter) : "—"}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

