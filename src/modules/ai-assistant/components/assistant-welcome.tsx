"use client";

import { useTranslation } from "@/context/i18n-context";

const STARTERS = ["baptized", "income", "new_members", "birthdays"] as const;

/** First screen: what the assistant does and four questions to start with. */
export function AssistantWelcome({ onPick }: { onPick: (prompt: string) => void }) {
  const { t } = useTranslation();

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-2 overflow-y-auto px-6 py-8 text-center">
      <h3 className="text-lg font-semibold">{t("ai.assistant.welcome.title")}</h3>
      <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">{t("ai.assistant.welcome.description")}</p>
      <div className="mt-4 grid w-full max-w-md grid-cols-1 gap-2 sm:grid-cols-2">
        {STARTERS.map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => onPick(t(`ai.assistant.starters.${key}.prompt`))}
            className="flex flex-col gap-1 rounded-xl border bg-card p-3 text-left transition-colors hover:border-primary/40 hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            <span className="text-sm font-medium">{t(`ai.assistant.starters.${key}.title`)}</span>
            <span className="text-xs leading-snug text-muted-foreground">{t(`ai.assistant.starters.${key}.description`)}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
