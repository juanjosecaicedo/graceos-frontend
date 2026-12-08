"use client";

import { AlertCircleIcon, RotateCcwIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";

/** useChat reports the response body as the error text; Laravel's JSON carries a translated message. */
const laravelMessage = (error: Error) => {
  try {
    return (JSON.parse(error.message) as { message?: string }).message ?? null;
  } catch {
    return null;
  }
};

export function AssistantError({ error, onRetry }: { error: Error; onRetry: () => void }) {
  const { t } = useTranslation();
  const detail = laravelMessage(error);

  return (
    <div role="alert" className="flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-sm">
      <AlertCircleIcon className="mt-0.5 size-4 shrink-0 text-destructive" />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="font-medium">{t("ai.assistant.error.title")}</p>
        <p className="text-muted-foreground">{detail ?? t("ai.assistant.error.description")}</p>
      </div>
      <Button size="sm" variant="outline" onClick={onRetry}>
        <RotateCcwIcon /> {t("ai.assistant.error.retry")}
      </Button>
    </div>
  );
}
