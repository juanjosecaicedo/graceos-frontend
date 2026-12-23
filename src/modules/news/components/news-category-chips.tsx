"use client";

import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";
import { NewsSummary } from "../types";

interface NewsCategoryChipsProps {
  value: string;
  onChange: (value: string) => void;
  summary?: NewsSummary;
}

const CHIPS = [
  { key: "all", label_key: "news.chips.all" },
  { key: "announcement", label_key: "news.chips.announcement" },
  { key: "event", label_key: "news.chips.event" },
  { key: "campaign", label_key: "news.chips.campaign" },
  { key: "testimony", label_key: "news.chips.testimony" },
  { key: "internal", label_key: "news.chips.internal" },
  { key: "saved", label_key: "news.chips.saved" },
] as const;

function countFor(key: string, summary?: NewsSummary): number | undefined {
  if (!summary) return undefined;
  if (key === "all") return summary.total;
  if (key === "saved") return summary.saved;
  return summary.categories[key] ?? 0;
}

export function NewsCategoryChips({ value, onChange, summary }: NewsCategoryChipsProps) {
  const { t } = useTranslation();

  return (
    <div
      role="group"
      aria-label={t("news.chips.label")}
      className="-mx-4 flex gap-2 overflow-x-auto px-4 py-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0"
    >
      {CHIPS.map(({ key, label_key }) => (
        <Button
          key={key}
          type="button"
          variant={value === key ? "default" : "outline"}
          aria-pressed={value === key}
          onClick={() => onChange(key)}
          className="h-10 shrink-0 rounded-full px-4"
        >
          {t(label_key)}
          <span className="text-xs tabular-nums opacity-80">{countFor(key, summary)}</span>
        </Button>
      ))}
    </div>
  );
}
