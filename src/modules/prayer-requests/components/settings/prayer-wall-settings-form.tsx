"use client";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { useTranslation } from "@/context/i18n-context";
import { PrayerWallSettings } from "../../types";
import { PrayerWallSettingsFormValues, createPrayerWallSettingsSchema } from "../../validations/settings";
import { IntercessorTeamField } from "./intercessor-team-field";
import { SettingsCategoriesField } from "./settings-categories-field";
import { SettingsNumberField } from "./settings-number-field";
import { SettingsSection } from "./settings-section";
import { SettingsSwitchField } from "./settings-switch-field";

interface Props {
  settings: PrayerWallSettings;
  isPending: boolean;
  onSubmit: (values: PrayerWallSettingsFormValues) => Promise<void>;
}

export function PrayerWallSettingsForm({ settings, isPending, onSubmit }: Props) {
  const { t } = useTranslation();
  const form = useForm({
    resolver: zodResolver(createPrayerWallSettingsSchema(t)),
    defaultValues: { ...settings },
  });
  const k = (key: string) => t(`prayer_requests.settings.${key}`);

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-2">
        <SettingsSection title={k("intercessors_title")} description={k("intercessors_help")}>
          <Controller
            control={form.control} name="intercessor_team_id"
            render={({ field }) => (
              <Field>
                <FieldLabel htmlFor="intercessor_team_id">{k("team_label")}</FieldLabel>
                <IntercessorTeamField
                  id="intercessor_team_id" churchId={settings.church_id} value={field.value}
                  initialLabel={settings.intercessor_team?.name} onChange={(id) => field.onChange(id)}
                />
              </Field>
            )}
          />
          <SettingsSwitchField control={form.control} name="notify_pastors" label={k("notify_pastors")} />
        </SettingsSection>
        <SettingsSection title={k("renewal_title")} description={k("renewal_help")}>
          <SettingsNumberField control={form.control} name="renewal_days" label={k("renewal_days")} unit={k("days_active")} />
          <SettingsNumberField control={form.control} name="archive_after_days" label={k("archive_after_days")} unit={k("days")} />
        </SettingsSection>
        <SettingsSection title={k("encouragements_title")} description={k("encouragements_help")}>
          <SettingsSwitchField control={form.control} name="encouragements_enabled" label={k("encouragements_enabled")} />
          <SettingsSwitchField
            control={form.control} name="encouragements_require_review"
            label={k("encouragements_require_review")} description={k("encouragements_require_review_help")}
          />
          <SettingsNumberField
            control={form.control} name="encouragement_max_length" label={k("encouragement_max_length")} unit={k("characters")}
          />
        </SettingsSection>
        <SettingsSection title={k("categories_title")} description={k("categories_help")}>
          <SettingsCategoriesField control={form.control} />
        </SettingsSection>
      </div>
      <div className="flex justify-end">
        <Button type="submit" disabled={isPending}>{k("save")}</Button>
      </div>
    </form>
  );
}
