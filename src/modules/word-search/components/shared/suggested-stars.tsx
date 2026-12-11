"use client";

import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";

interface Props {
  suggested?: number;
  current: number;
  onUse: (stars: number) => void;
}

/**
 * The stars the levels before a world suggest asking for: the stars a member
 * earns on average per level, by difficulty. One click applies them.
 */
export function SuggestedStars({ suggested, current, onUse }: Props) {
  const { t } = useTranslation();

  if (suggested === undefined) return null;

  return (
    <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
      <Sparkles className="size-4" aria-hidden="true" />
      <span>{t("word_search.stars.suggested", { stars: suggested })}</span>
      {current !== suggested && (
        <Button type="button" variant="link" size="sm" className="h-auto p-0" onClick={() => onUse(suggested)}>
          {t("word_search.stars.use", { stars: suggested })}
        </Button>
      )}
    </div>
  );
}
