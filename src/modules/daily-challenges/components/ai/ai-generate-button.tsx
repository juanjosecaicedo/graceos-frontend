"use client";

import Link from "next/link";
import { SparklesIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";
import { useAiStatus } from "@/modules/ai/hooks/useAiQueries";

/** "Generate with AI" entry point; hidden while AI is off for this module. */
export function AiGenerateButton() {
  const { t, locale } = useTranslation();
  const { data: status } = useAiStatus();

  if (!status?.features.daily_challenges) return null;

  return (
    <Button asChild variant="outline">
      <Link href={`/${locale}/daily-challenges/generate`}>
        <SparklesIcon data-icon="inline-start" />
        {t("daily_challenges.ai.button")}
      </Link>
    </Button>
  );
}
