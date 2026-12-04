"use client";

import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";

const SUGGESTIONS = ["jesus_miracles", "kings", "parables", "women", "acts", "psalms_proverbs"] as const;

/** AI Elements "Suggestion": one-tap topics to start from. */
export function AiTopicSuggestions({ onPick, disabled }: { onPick: (topic: string) => void; disabled?: boolean }) {
  const { t } = useTranslation();

  return (
    <div
      className="no-scrollbar flex gap-2 overflow-x-auto overscroll-x-contain"
      role="group"
      aria-label={t("daily_challenges.ai.suggestions.label")}
    >
      {SUGGESTIONS.map((key) => {
        const topic = t(`daily_challenges.ai.suggestions.${key}`);
        return (
          <Button
            key={key}
            type="button"
            size="sm"
            variant="outline"
            className="shrink-0 rounded-full"
            disabled={disabled}
            onClick={() => onPick(topic)}
          >
            {topic}
          </Button>
        );
      })}
    </div>
  );
}
