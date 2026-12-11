"use client";

import Link from "next/link";
import { TriangleAlert } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import { WordSearchSummary } from "../../types";

/** Curated levels left ahead of the member who has gone furthest, when 20 or fewer remain. */
const WARN_AT = 20;

/**
 * A warning banner as in the design: amber, the count in bold followed by the
 * explanation on the same line, and the action on the right.
 */
export function LevelsAheadAlert({ summary }: { summary: WordSearchSummary }) {
  const { t, locale } = useTranslation();

  if (summary.players === 0 || summary.levels_ahead > WARN_AT) return null;

  return (
    <div
      role="status"
      className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-500/40 dark:bg-amber-950/40 dark:text-amber-100"
    >
      <TriangleAlert className="size-4 shrink-0" aria-hidden="true" />
      <p className="min-w-0 flex-[1_1_320px]">
        <strong className="font-semibold">{t("word_search.ahead.title", { count: summary.levels_ahead })}</strong>{" "}
        {t("word_search.ahead.description", { furthest: summary.furthest_level, next: summary.curated_levels + 1 })}
      </p>
      <Link
        href={`/${locale}/word-search/ai`}
        className="font-semibold underline-offset-4 hover:underline"
      >
        {t("word_search.ahead.action")}
      </Link>
    </div>
  );
}
