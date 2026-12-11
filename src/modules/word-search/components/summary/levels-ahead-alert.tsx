"use client";

import Link from "next/link";
import { TriangleAlert } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useTranslation } from "@/context/i18n-context";
import { WordSearchSummary } from "../../types";

/** Curated levels left ahead of the member who has gone furthest, when 20 or fewer remain. */
const WARN_AT = 20;

export function LevelsAheadAlert({ summary }: { summary: WordSearchSummary }) {
  const { t, locale } = useTranslation();

  if (summary.players === 0 || summary.levels_ahead > WARN_AT) return null;

  return (
    <Alert>
      <TriangleAlert />
      <AlertTitle>{t("word_search.ahead.title", { count: summary.levels_ahead })}</AlertTitle>
      <AlertDescription>
        <p>
          {t("word_search.ahead.description", { furthest: summary.furthest_level, next: summary.curated_levels + 1 })}
        </p>
        <Link href={`/${locale}/word-search/ai`} className="font-medium underline underline-offset-4">
          {t("word_search.ahead.action")}
        </Link>
      </AlertDescription>
    </Alert>
  );
}
