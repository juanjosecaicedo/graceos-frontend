"use client";

import type { Control } from "react-hook-form";
import { useTranslation } from "@/context/i18n-context";
import type { ChurchSettingsFormData } from "../../validations";
import { SettingsCard } from "../layout/settings-card";
import { ChurchTextField } from "./ChurchTextField";

export function ChurchContactCard({ control }: { control: Control<ChurchSettingsFormData> }) {
  const { t } = useTranslation();

  return (
    <SettingsCard title={t("settings.church.contact_title")} description={t("settings.church.contact_description")}>
      <div className="grid gap-4 md:grid-cols-2">
        <ChurchTextField control={control} name="app_email" type="email" label={t("settings.church.email_label")} placeholder={t("settings.church.email_placeholder")} />
        <ChurchTextField control={control} name="app_phone" type="tel" label={t("settings.church.phone_label")} placeholder={t("settings.church.phone_placeholder")} />
        <ChurchTextField control={control} name="website_url" type="url" label={t("settings.church.website_label")} placeholder={t("settings.church.website_placeholder")} />
        <ChurchTextField control={control} name="app_address" multiline label={t("settings.church.address_label")} placeholder={t("settings.church.address_placeholder")} />
      </div>
    </SettingsCard>
  );
}
