"use client";

import type { UseFormReturn } from "react-hook-form";
import { useTranslation } from "@/context/i18n-context";
import type { TestimoniesSettingsFormData } from "../validations";
import { SettingsCard } from "./layout/settings-card";
import { SettingsFormSection } from "./layout/settings-form-section";
import { SettingsSwitchField } from "./fields/settings-switch-field";

interface Props {
  form: UseFormReturn<TestimoniesSettingsFormData>;
  onSubmit: (data: TestimoniesSettingsFormData) => Promise<void>;
}

const LABELS = {
  testimonies_cross_church_enabled: "settings.testimonies.cross_church_label",
  testimonies_auto_approve: "settings.testimonies.auto_approve_label",
};

/** System-wide rules of the testimonies wall in the members' app. */
export function TestimoniesSettingsTab({ form, onSubmit }: Props) {
  const { t } = useTranslation();

  return (
    <SettingsFormSection form={form} labels={LABELS} onSubmit={onSubmit}>
      <SettingsCard title={t("settings.testimonies.network_title")} description={t("settings.testimonies.network_description")}>
        <SettingsSwitchField
          control={form.control}
          name="testimonies_cross_church_enabled"
          label={t(LABELS.testimonies_cross_church_enabled)}
          description={t("settings.testimonies.cross_church_description")}
        />
      </SettingsCard>
      <SettingsCard title={t("settings.testimonies.moderation_title")} description={t("settings.testimonies.moderation_description")}>
        <SettingsSwitchField
          control={form.control}
          name="testimonies_auto_approve"
          label={t(LABELS.testimonies_auto_approve)}
          description={t("settings.testimonies.auto_approve_description")}
        />
      </SettingsCard>
    </SettingsFormSection>
  );
}
