"use client";

import { Progress } from "@/components/ui/progress";
import { Spinner } from "@/components/ui/spinner";
import { useTranslation } from "@/context/i18n-context";

/** How many parts of the world are written; levels appear below as they arrive. */
export function WorldAiProgress({ done, total, levels }: { done: number; total: number; levels: number }) {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col gap-3 rounded-xl border p-4">
      <div className="flex items-center gap-3 text-sm">
        <Spinner />
        <span>{total > 0 ? t("word_search.ai.progress", { done, total, levels }) : t("word_search.ai.running")}</span>
      </div>
      {total > 0 && <Progress value={(done / total) * 100} aria-label={t("word_search.ai.progress_aria")} />}
    </div>
  );
}
