"use client";

import type { UseFormReturn } from "react-hook-form";
import { useTranslation } from "@/context/i18n-context";
import type { ChatSettingsFormData } from "../validations";
import { SettingsCard } from "./layout/settings-card";
import { SettingsFormSection } from "./layout/settings-form-section";
import { SettingsSwitchField } from "./fields/settings-switch-field";

interface Props {
  form: UseFormReturn<ChatSettingsFormData>;
  onSubmit: (data: ChatSettingsFormData) => Promise<void>;
}

const LABELS = {
  chat_member_direct_enabled: "settings.chat.direct_label",
  chat_member_channels_enabled: "settings.chat.channels_label",
  chat_cross_church_enabled: "settings.chat.cross_church_label",
};

export function ChatSettingsTab({ form, onSubmit }: Props) {
  const { t } = useTranslation();
  const field = (name: keyof ChatSettingsFormData, description: string) => (
    <SettingsSwitchField control={form.control} name={name} label={t(LABELS[name])} description={t(description)} />
  );

  return (
    <SettingsFormSection form={form} labels={LABELS} onSubmit={onSubmit}>
      <SettingsCard title={t("settings.chat.members_title")} description={t("settings.chat.members_description")}>
        {field("chat_member_direct_enabled", "settings.chat.direct_description")}
        {field("chat_member_channels_enabled", "settings.chat.channels_description")}
        {field("chat_cross_church_enabled", "settings.chat.cross_church_description")}
        <p className="text-sm text-muted-foreground">{t("settings.chat.off_note")}</p>
      </SettingsCard>
    </SettingsFormSection>
  );
}
