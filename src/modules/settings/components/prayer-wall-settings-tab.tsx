"use client";

import type { UseFormReturn } from "react-hook-form";
import { useTranslation } from "@/context/i18n-context";
import type { PrayerWallSettingsFormData } from "../validations";
import { SettingsCard } from "./layout/settings-card";
import { SettingsFormSection } from "./layout/settings-form-section";
import { SettingsSwitchField } from "./fields/settings-switch-field";

interface Props {
  form: UseFormReturn<PrayerWallSettingsFormData>;
  onSubmit: (data: PrayerWallSettingsFormData) => Promise<void>;
}

const LABELS = {
  prayer_wall_cross_church_enabled: "settings.prayer_wall.cross_church_label",
};

/** System-wide rules of the prayer wall; per-church rules live in the module's own settings. */
export function PrayerWallSettingsTab({ form, onSubmit }: Props) {
  const { t } = useTranslation();

  return (
    <SettingsFormSection form={form} labels={LABELS} onSubmit={onSubmit}>
      <SettingsCard title={t("settings.prayer_wall.network_title")} description={t("settings.prayer_wall.network_description")}>
        <SettingsSwitchField
          control={form.control}
          name="prayer_wall_cross_church_enabled"
          label={t(LABELS.prayer_wall_cross_church_enabled)}
          description={t("settings.prayer_wall.cross_church_description")}
        />
        <p className="text-sm text-muted-foreground">{t("settings.prayer_wall.privacy_note")}</p>
      </SettingsCard>
    </SettingsFormSection>
  );
}
