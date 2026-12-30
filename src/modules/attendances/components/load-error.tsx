"use client";

import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";

export function LoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  const { t } = useTranslation();
  return (
    <div role="alert" className="flex flex-wrap items-center gap-3">
      <p className="text-muted-foreground">{message}</p>
      <Button variant="outline" onClick={onRetry}>{t("attendances.retry")}</Button>
    </div>
  );
}
