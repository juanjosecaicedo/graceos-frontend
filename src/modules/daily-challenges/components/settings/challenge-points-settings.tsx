"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useTranslation } from "@/context/i18n-context";
import { DailyChallengeConfiguration } from "../../types";

type PointsKey =
  | "daily_challenge_points_participation"
  | "daily_challenge_points_easy"
  | "daily_challenge_points_medium"
  | "daily_challenge_points_hard"
  | "daily_challenge_streak_bonus_points"
  | "daily_challenge_streak_bonus_every";

const KEYS: PointsKey[] = [
  "daily_challenge_points_participation",
  "daily_challenge_points_easy",
  "daily_challenge_points_medium",
  "daily_challenge_points_hard",
  "daily_challenge_streak_bonus_points",
  "daily_challenge_streak_bonus_every",
];

interface Props {
  values: DailyChallengeConfiguration;
  onChange: (key: PointsKey, value: number) => void;
}

export function ChallengePointsSettings({ values, onChange }: Props) {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-muted-foreground">{t("daily_challenges.settings.points_description")}</p>
      <div className="grid gap-4 sm:grid-cols-3">
        {KEYS.map((key) => (
          <div key={key} className="flex flex-col gap-1.5">
            <Label htmlFor={key}>{t(`daily_challenges.settings.${key}`)}</Label>
            <Input
              id={key} type="number" min={0} max={1000}
              value={values[key]}
              onChange={(e) => onChange(key, Math.max(0, Number(e.target.value) || 0))}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
