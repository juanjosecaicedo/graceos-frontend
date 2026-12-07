"use client";

import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useTranslation } from "@/context/i18n-context";
import { DailyChallengeConfiguration } from "../../types";
import { GameSettingInput } from "./game-setting-input";
import { GameSettingsSection } from "./game-settings-section";

interface Props {
  values: DailyChallengeConfiguration;
  onChange: <K extends keyof DailyChallengeConfiguration>(key: K, value: DailyChallengeConfiguration[K]) => void;
}

const num = (value: string, min: number, max: number) => Math.min(max, Math.max(min, Number(value) || 0));

/** Weekly leagues and cell competitions. */
export function ChallengeLeagueGroupSettings({ values, onChange }: Props) {
  const { t } = useTranslation();
  const k = (key: string) => t(`daily_challenges.settings.game.${key}`);

  return (
    <>
      <GameSettingsSection
        id="leagues_enabled" title={k("leagues_title")} description={k("leagues_description")}
        enabled={values.daily_challenge_leagues_enabled} onEnabledChange={(v) => onChange("daily_challenge_leagues_enabled", v)}
      >
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="league_scope">{k("league_scope")}</Label>
          <Select value={values.daily_challenge_league_scope} onValueChange={(v) => onChange("daily_challenge_league_scope", v as "church" | "global")}>
            <SelectTrigger id="league_scope" className="w-full"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="church">{k("league_scope_church")}</SelectItem>
              <SelectItem value="global">{k("league_scope_global")}</SelectItem>
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground">{k("league_scope_hint")}</p>
        </div>
        <GameSettingInput id="league_size" label={k("league_size")} hint={k("league_size_hint")} min={5} max={100}
          value={values.daily_challenge_league_group_size} onChange={(v) => onChange("daily_challenge_league_group_size", num(v, 5, 100))} />
        <GameSettingInput id="league_promote" label={k("league_promote")} hint={k("league_promote_hint")} min={0} max={50}
          value={values.daily_challenge_league_promote} onChange={(v) => onChange("daily_challenge_league_promote", num(v, 0, 50))} />
        <GameSettingInput id="league_demote" label={k("league_demote")} hint={k("league_demote_hint")} min={0} max={50}
          value={values.daily_challenge_league_demote} onChange={(v) => onChange("daily_challenge_league_demote", num(v, 0, 50))} />
        <GameSettingInput id="league_divisions" type="text" wide label={k("league_divisions")} hint={k("league_divisions_hint")}
          value={values.daily_challenge_league_divisions} onChange={(v) => onChange("daily_challenge_league_divisions", v)} />
      </GameSettingsSection>

      <GameSettingsSection
        id="groups_enabled" title={k("groups_title")} description={k("groups_description")}
        enabled={values.daily_challenge_groups_enabled} onEnabledChange={(v) => onChange("daily_challenge_groups_enabled", v)}
      >
        <GameSettingInput id="group_quorum" label={k("group_quorum")} hint={k("group_quorum_hint")} min={1} max={100}
          value={values.daily_challenge_group_quorum} onChange={(v) => onChange("daily_challenge_group_quorum", num(v, 1, 100))} />
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="group_scoring">{k("group_scoring")}</Label>
          <Select value={values.daily_challenge_group_scoring} onValueChange={(v) => onChange("daily_challenge_group_scoring", v as "average" | "total")}>
            <SelectTrigger id="group_scoring" className="w-full"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="average">{t("daily_challenges.competitions.form.scoring_average")}</SelectItem>
              <SelectItem value="total">{t("daily_challenges.competitions.form.scoring_total")}</SelectItem>
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground">{k("group_scoring_hint")}</p>
        </div>
      </GameSettingsSection>
    </>
  );
}
