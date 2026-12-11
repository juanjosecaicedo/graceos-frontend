"use client";

import { Check } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import { WordSearchPreview } from "../../types";

const CHECKS = ["once", "contained", "filler", "hidden"] as const;

/** What the server checked on the grid it built; it only returns grids that pass. */
export function PreviewChecks({ preview }: { preview: WordSearchPreview }) {
  const { t } = useTranslation();

  return (
    <ul className="flex flex-col gap-1.5 text-sm">
      {CHECKS.map((check) => (
        <li key={check} className="flex items-start gap-2">
          <Check className="mt-0.5 size-4 text-emerald-600" aria-hidden="true" />
          <span>{t(`word_search.preview.checks.${check}`)}</span>
        </li>
      ))}
      <li className="text-xs text-muted-foreground">{t("word_search.preview.free_cells", { count: preview.free_cells })}</li>
    </ul>
  );
}
