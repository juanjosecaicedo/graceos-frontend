"use client";

import { useState } from "react";
import { Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { SettingsPanelLoading } from "@/modules/settings/components/settings-panel-loading";
import { useTranslation } from "@/context/i18n-context";
import { useDailyChallengeSettings } from "../../hooks/useDailyChallengeSettings";
import { DailyChallengeConfiguration } from "../../types";
import { ChallengeChurchToggleCard } from "./challenge-church-toggle-card";
import { ChallengeGeneralSettings } from "./challenge-general-settings";
import { ChallengeLeagueGroupSettings } from "./challenge-league-group-settings";
import { ChallengePointsSettings } from "./challenge-points-settings";
import { ChallengeStreakMissionSettings } from "./challenge-streak-mission-settings";

/** System-wide settings of the daily challenge, inside the Settings page. */
export function DailyChallengeSettingsTab() {
  const { t } = useTranslation();
  const { settings, isLoading, isSaving, saveSettings } =
    useDailyChallengeSettings();
  const [draft, setDraft] = useState<DailyChallengeConfiguration | null>(null);
  const values = draft ?? settings;

  const update = <K extends keyof DailyChallengeConfiguration>(
    key: K,
    value: DailyChallengeConfiguration[K],
  ) => setDraft((prev) => ({ ...(prev ?? settings), [key]: value }));

  if (isLoading) return <SettingsPanelLoading />;

  return (
    <div className="flex flex-col gap-6">
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          await saveSettings(values);
          setDraft(null);
        }}
      >
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Trophy className="size-5 text-primary" aria-hidden="true" />
              <CardTitle>{t("daily_challenges.settings.title")}</CardTitle>
            </div>
            <CardDescription>
              {t("daily_challenges.settings.description")}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-6">
            <ChallengeGeneralSettings values={values} onChange={update} />
            <Separator />
            <div className="flex flex-col gap-2">
              <h3 className="font-semibold">
                {t("daily_challenges.settings.points_title")}
              </h3>
              <ChallengePointsSettings values={values} onChange={update} />
            </div>
            <Separator />
            <div className="flex flex-col gap-3">
              <h3 className="font-semibold">{t("daily_challenges.settings.game.title")}</h3>
              <ChallengeStreakMissionSettings values={values} onChange={update} />
              <ChallengeLeagueGroupSettings values={values} onChange={update} />
            </div>
            <div className="flex justify-end gap-2">
              {draft && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setDraft(null)}
                >
                  {t("daily_challenges.settings.discard")}
                </Button>
              )}
              <Button type="submit" disabled={isSaving || !draft}>
                {isSaving ? t("common.saving") : t("common.save_changes")}
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
      <ChallengeChurchToggleCard networkOn={settings.daily_challenge_network_enabled} />
    </div>
  );
}
