"use client";

import { CircleAlert, CircleCheck } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";

export interface ScanResult {
  id: number;
  ok: boolean;
  text: string;
}

export function ScanResults({ results, isSaving }: { results: ScanResult[]; isSaving: boolean }) {
  const { t } = useTranslation();

  return (
    <div role="status" className="min-h-6">
      {results.length === 0 && <p className="text-muted-foreground">{t(isSaving ? "attendances.scan.saving" : "attendances.scan.waiting")}</p>}
      <ul className="flex flex-col gap-1.5">
        {results.map(({ id, ok, text }) => (
          <li key={id} className="flex gap-2">
            {ok
              ? <CircleCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary dark:text-green-400" />
              : <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-destructive" />}
            <span className="font-medium">{ok ? t("attendances.scan.present", { name: text }) : text}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
