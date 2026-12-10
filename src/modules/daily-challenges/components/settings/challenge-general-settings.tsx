"use client";

import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useTranslation } from "@/context/i18n-context";
import { DailyChallengeConfiguration } from "../../types";
import { ChallengeSettingRow } from "./challenge-setting-row";

interface Props {
  values: DailyChallengeConfiguration;
  onChange: <K extends keyof DailyChallengeConfiguration>(key: K, value: DailyChallengeConfiguration[K]) => void;
}

type BoolKey = "daily_challenge_enabled" | "daily_challenge_ranking_visible" | "daily_challenge_network_enabled" | "daily_challenge_reminders_enabled";

export function ChallengeGeneralSettings({ values, onChange }: Props) {
  const { t } = useTranslation();
  const switches: BoolKey[] = [
    "daily_challenge_enabled", "daily_challenge_ranking_visible", "daily_challenge_network_enabled", "daily_challenge_reminders_enabled",
  ];

  return (
    <div className="flex flex-col gap-3">
      {switches.map((key) => (
        <ChallengeSettingRow key={key} id={key} label={t(`daily_challenges.settings.${key}`)} description={t(`daily_challenges.settings.${key}_description`)}>
          <Switch id={key} checked={values[key]} onCheckedChange={(v) => onChange(key, v)} />
        </ChallengeSettingRow>
      ))}

      <ChallengeSettingRow id="max_per_day" label={t("daily_challenges.settings.max_per_day")} description={t("daily_challenges.settings.max_per_day_description")}>
        <Input
          id="max_per_day" type="number" min={1} max={10} className="w-24"
          value={values.daily_challenge_max_per_day}
          onChange={(e) => onChange("daily_challenge_max_per_day", Math.max(1, Number(e.target.value) || 1))}
        />
      </ChallengeSettingRow>

      {values.daily_challenge_reminders_enabled && (
        <div className="grid gap-3 sm:grid-cols-2">
          {(["daily_challenge_reminder_time", "daily_challenge_streak_reminder_time"] as const).map((key) => (
            <ChallengeSettingRow key={key} id={key} label={t(`daily_challenges.settings.${key}`)} description={t(`daily_challenges.settings.${key}_description`)}>
              <Input id={key} type="time" className="w-32" value={values[key]} onChange={(e) => onChange(key, e.target.value)} />
            </ChallengeSettingRow>
          ))}
        </div>
      )}

      <fieldset className="flex flex-col gap-3 rounded-lg border p-4">
        <legend className="px-1 text-sm font-semibold">{t("daily_challenges.settings.past_mode")}</legend>
        <RadioGroup
          value={values.daily_challenge_past_mode}
          onValueChange={(v) => onChange("daily_challenge_past_mode", v as DailyChallengeConfiguration["daily_challenge_past_mode"])}
        >
          {(["practice", "hidden"] as const).map((mode) => (
            <div key={mode} className="flex items-start gap-3">
              <RadioGroupItem value={mode} id={`past-${mode}`} className="mt-0.5" />
              <Label htmlFor={`past-${mode}`} className="flex flex-col items-start gap-0.5 font-normal">
                <span className="font-medium">{t(`daily_challenges.settings.past_${mode}`)}</span>
                <span className="text-muted-foreground">{t(`daily_challenges.settings.past_${mode}_description`)}</span>
              </Label>
            </div>
          ))}
        </RadioGroup>
      </fieldset>
    </div>
  );
}
