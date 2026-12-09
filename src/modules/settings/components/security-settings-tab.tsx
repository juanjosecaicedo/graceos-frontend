"use client";

import type { UseFormReturn } from "react-hook-form";
import { useTranslation } from "@/context/i18n-context";
import type { SecurityFormData } from "../validations";
import { SettingsCard } from "./layout/settings-card";
import { SettingsFormSection } from "./layout/settings-form-section";
import { SettingsNumberField } from "./fields/settings-number-field";
import { SettingsSwitchField } from "./fields/settings-switch-field";

interface Props {
  form: UseFormReturn<SecurityFormData>;
  onSubmit: (data: SecurityFormData) => Promise<void>;
}

const LABELS = {
  security_session_timeout: "settings.security.session_timeout_label",
  security_password_expiry: "settings.security.password_expiry_label",
  security_login_attempts: "settings.security.login_attempts_label",
  security_audit_log_purge_enabled: "settings.security.audit_log_purge_enabled_label",
  security_audit_log_retention_days: "settings.security.audit_log_retention_days_label",
};

export function SecuritySettingsTab({ form, onSubmit }: Props) {
  const { t } = useTranslation();
  const field = (name: keyof SecurityFormData, min: number, description?: string) => (
    <SettingsNumberField control={form.control} name={name} min={min} label={t(LABELS[name])} description={description} />
  );

  return (
    <SettingsFormSection form={form} labels={LABELS} onSubmit={onSubmit}>
      <SettingsCard title={t("settings.security.access_title")} description={t("settings.security.access_description")}>
        <div className="grid gap-4 md:grid-cols-3">
          {field("security_session_timeout", 0, t("settings.security.session_timeout_description"))}
          {field("security_password_expiry", 0, t("settings.security.password_expiry_description"))}
          {field("security_login_attempts", 1)}
        </div>
      </SettingsCard>
      <SettingsCard title={t("settings.security.audit_title")} description={t("settings.security.audit_description")}>
        <SettingsSwitchField
          control={form.control}
          name="security_audit_log_purge_enabled"
          label={t("settings.security.audit_log_purge_enabled_label")}
          description={t("settings.security.audit_log_purge_enabled_description")}
        />
        <div className="max-w-xs">
          {field("security_audit_log_retention_days", 1, t("settings.security.audit_log_retention_days_description"))}
        </div>
      </SettingsCard>
    </SettingsFormSection>
  );
}
