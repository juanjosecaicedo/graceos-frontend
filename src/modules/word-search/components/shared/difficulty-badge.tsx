"use client";

import { Badge } from "@/components/ui/badge";
import { useTranslation } from "@/context/i18n-context";
import { WordSearchDifficulty } from "../../types";

export function DifficultyBadge({ difficulty }: { difficulty: WordSearchDifficulty }) {
  const { t } = useTranslation();

  return <Badge variant="outline">{t(`word_search.difficulty.${difficulty}`)}</Badge>;
}
