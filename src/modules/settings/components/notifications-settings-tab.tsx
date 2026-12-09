"use client";

import type { UseFormReturn } from "react-hook-form";
import { FieldSeparator } from "@/components/ui/field";
import { useTranslation } from "@/context/i18n-context";
import type { NotificationsFormData } from "../validations";
import { SettingsCard } from "./layout/settings-card";
import { SettingsFormSection } from "./layout/settings-form-section";
import { SettingsSwitchField } from "./fields/settings-switch-field";

interface Props {
  form: UseFormReturn<NotificationsFormData>;
  onSubmit: (data: NotificationsFormData) => Promise<void>;
}

const LABELS = {
  notifications_email_enabled: "settings.notifications.email_label",
  notifications_whatsapp_enabled: "settings.notifications.whatsapp_label",
};

export function NotificationsSettingsTab({ form, onSubmit }: Props) {
  const { t } = useTranslation();

  return (
    <SettingsFormSection form={form} labels={LABELS} onSubmit={onSubmit}>
      <SettingsCard title={t("settings.notifications.title")} description={t("settings.notifications.description")}>
        <SettingsSwitchField
          control={form.control}
          name="notifications_email_enabled"
          label={t("settings.notifications.email_label")}
          description={t("settings.notifications.email_description")}
        />
        <FieldSeparator />
        <SettingsSwitchField
          control={form.control}
          name="notifications_whatsapp_enabled"
          label={t("settings.notifications.whatsapp_label")}
          description={t("settings.notifications.whatsapp_description")}
        />
      </SettingsCard>
    </SettingsFormSection>
  );
}
