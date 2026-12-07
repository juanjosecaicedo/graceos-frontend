"use client";

import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useTranslation } from "@/context/i18n-context";
import { DailyChallengeConfiguration } from "../../types";
import { GameSettingInput } from "./game-setting-input";
import { GameSettingsSection } from "./game-settings-section";

interface Props {
  values: DailyChallengeConfiguration;
  onChange: <K extends keyof DailyChallengeConfiguration>(key: K, value: DailyChallengeConfiguration[K]) => void;
}

const num = (value: string, min: number, max: number) => Math.min(max, Math.max(min, Number(value) || 0));

/** Streak freezes and milestones, and how many missions members get. */
export function ChallengeStreakMissionSettings({ values, onChange }: Props) {
  const { t } = useTranslation();
  const k = (key: string) => t(`daily_challenges.settings.game.${key}`);

  return (
    <>
      <GameSettingsSection
        id="freezes_enabled" title={k("streak_title")} description={k("streak_description")}
        enabled={values.daily_challenge_freezes_enabled} onEnabledChange={(v) => onChange("daily_challenge_freezes_enabled", v)}
      >
        <GameSettingInput id="freezes_max" label={k("freezes_max")} hint={k("freezes_max_hint")} min={0} max={10}
          value={values.daily_challenge_freezes_max} onChange={(v) => onChange("daily_challenge_freezes_max", num(v, 0, 10))} />
        <GameSettingInput id="freeze_every" label={k("freeze_every")} hint={k("freeze_every_hint")} min={0} max={60}
          value={values.daily_challenge_freeze_every} onChange={(v) => onChange("daily_challenge_freeze_every", num(v, 0, 60))} />
        <GameSettingInput id="freeze_overflow" label={k("freeze_overflow")} hint={k("freeze_overflow_hint")} min={0} max={500}
          value={values.daily_challenge_freeze_overflow_points} onChange={(v) => onChange("daily_challenge_freeze_overflow_points", num(v, 0, 500))} />
        <div className="flex items-center justify-between gap-3 rounded-md border p-3 sm:col-span-2 lg:col-span-3">
          <div className="flex flex-col gap-0.5">
            <Label htmlFor="rest_days">{k("rest_days")}</Label>
            <p className="text-xs text-muted-foreground">{k("rest_days_hint")}</p>
          </div>
          <Switch id="rest_days" checked={values.daily_challenge_rest_days_keep_streak}
            onCheckedChange={(v) => onChange("daily_challenge_rest_days_keep_streak", v)} />
        </div>
        <GameSettingInput id="milestones" type="text" wide label={k("milestones")} hint={k("milestones_hint")}
          value={values.daily_challenge_streak_milestones} onChange={(v) => onChange("daily_challenge_streak_milestones", v)} />
      </GameSettingsSection>

      <GameSettingsSection
        id="missions_enabled" title={k("missions_title")} description={k("missions_description")}
        enabled={values.daily_challenge_missions_enabled} onEnabledChange={(v) => onChange("daily_challenge_missions_enabled", v)}
      >
        <GameSettingInput id="missions_daily" label={k("missions_daily")} hint={k("missions_daily_hint")} min={0} max={6}
          value={values.daily_challenge_missions_daily} onChange={(v) => onChange("daily_challenge_missions_daily", num(v, 0, 6))} />
        <GameSettingInput id="missions_weekly" label={k("missions_weekly")} hint={k("missions_weekly_hint")} min={0} max={3}
          value={values.daily_challenge_missions_weekly} onChange={(v) => onChange("daily_challenge_missions_weekly", num(v, 0, 3))} />
        <GameSettingInput id="chest_points" label={k("chest_points")} hint={k("chest_points_hint")} min={0} max={500}
          value={values.daily_challenge_missions_chest_points} onChange={(v) => onChange("daily_challenge_missions_chest_points", num(v, 0, 500))} />
      </GameSettingsSection>
    </>
  );
}
