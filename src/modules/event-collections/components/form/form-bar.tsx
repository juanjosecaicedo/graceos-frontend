"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useTranslation } from "@/context/i18n-context";

export function FormBar({ label, isSaving, errorCount, children }: { label: string; isSaving: boolean; errorCount: number; children?: ReactNode }) {
  const { t } = useTranslation();

  return (
    <div className="sticky bottom-0 z-10 -mx-4 mt-auto -mb-4 flex flex-wrap items-center gap-2.5 border-t bg-card px-4 py-3">
      {errorCount > 0 ? (
        <p role="alert" className="min-w-40 flex-1 font-medium text-destructive">
          {errorCount === 1 ? t("eventCollections.form.errors_one") : t("eventCollections.form.errors_many", { count: errorCount })}
        </p>
      ) : <div className="min-w-40 flex-1 text-muted-foreground">{children}</div>}
      <Button type="submit" disabled={isSaving} className="h-12 flex-1 px-5 font-semibold sm:flex-none">{isSaving && <Spinner />}{label}</Button>
    </div>
  );
}
