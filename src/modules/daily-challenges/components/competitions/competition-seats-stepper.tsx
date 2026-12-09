"use client";

import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";

interface Props {
  value: number;
  onChange: (value: number) => void;
  disabled?: boolean;
}

/** − n + control for the seats of each group (1 to 10). */
export function CompetitionSeatsStepper({ value, onChange, disabled }: Props) {
  const { t } = useTranslation();

  return (
    <div className="inline-flex items-center rounded-lg border">
      <Button
        type="button" variant="ghost" size="icon" disabled={disabled || value <= 1}
        onClick={() => onChange(value - 1)} aria-label={t("daily_challenges.competitions.form.seats_less")}
      >
        <Minus />
      </Button>
      <output className="w-10 text-center font-semibold tabular-nums" aria-live="polite">{value}</output>
      <Button
        type="button" variant="ghost" size="icon" disabled={disabled || value >= 10}
        onClick={() => onChange(value + 1)} aria-label={t("daily_challenges.competitions.form.seats_more")}
      >
        <Plus />
      </Button>
    </div>
  );
}
