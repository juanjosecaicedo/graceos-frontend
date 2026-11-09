"use client";

import { CheckCircle2 } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";

export function FeedbackSuccessState() {
  const { t } = useTranslation();

  return (
    <div role="status" aria-live="polite" className="flex flex-col items-center justify-center gap-3 py-8 text-center">
      <div className="flex size-14 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-900/30">
        <CheckCircle2 className="size-7 text-emerald-600 dark:text-emerald-400" aria-hidden />
      </div>
      <div>
        <p className="font-semibold text-sm">{t("feedback.success.title")}</p>
        <p className="text-xs text-muted-foreground mt-1">{t("feedback.success.description")}</p>
      </div>
    </div>
  );
}

