"use client";

import type { UseFormReturn } from "react-hook-form";
import type { ChurchSettingsFormData } from "../validations";
import { SettingsFormSection } from "./layout/settings-form-section";
import { ChurchIdentityCard } from "./church/ChurchIdentityCard";
import { ChurchContactCard } from "./church/ChurchContactCard";
import { ChurchSettingsSocialFields } from "./church/ChurchSettingsSocialFields";
import { ChurchSettingsLocaleFields } from "./church/ChurchSettingsLocaleFields";
import { ChurchMediaCard } from "./church/ChurchMediaCard";

interface ChurchSettingsTabProps {
  form: UseFormReturn<ChurchSettingsFormData>;
  onSubmit: (data: ChurchSettingsFormData) => Promise<void>;
}

const LABELS: Partial<Record<keyof ChurchSettingsFormData, string>> = {
  app_name: "settings.church.name_label",
  app_primary_color: "settings.church.primary_color_label",
  app_email: "settings.church.email_label",
  app_phone: "settings.church.phone_label",
  website_url: "settings.church.website_label",
  app_address: "settings.church.address_label",
  facebook_url: "settings.church.facebook_label",
  instagram_url: "settings.church.instagram_label",
  tiktok_url: "settings.church.tiktok_label",
  youtube_url: "settings.church.youtube_label",
  system_timezone: "settings.church.timezone_label",
  system_language: "common.language",
  media_gallery_folder: "settings.church.media_folder_label",
  app_banner: "settings.church.banner_label",
};

export function ChurchSettingsTab({ form, onSubmit }: ChurchSettingsTabProps) {
  return (
    <SettingsFormSection form={form} labels={LABELS} onSubmit={onSubmit}>
      <ChurchIdentityCard form={form} />
      <ChurchContactCard control={form.control} />
      <ChurchSettingsSocialFields control={form.control} />
      <ChurchSettingsLocaleFields form={form} />
      <ChurchMediaCard control={form.control} />
    </SettingsFormSection>
  );
}
