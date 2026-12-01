"use client";

import React from "react";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { VolunteerOpportunitySettings } from "@/modules/volunteer-opportunities/types";
import { useTranslation } from "@/context/i18n-context";

interface VolunteerOpportunitiesSettingsTogglesProps {
  settings: VolunteerOpportunitySettings;
  onUpdate: <K extends keyof VolunteerOpportunitySettings>(
    key: K,
    value: VolunteerOpportunitySettings[K]
  ) => void;
}

export function VolunteerOpportunitiesSettingsToggles({
  settings,
  onUpdate,
}: VolunteerOpportunitiesSettingsTogglesProps) {
  const { t } = useTranslation();

  const toggleRow = (
    key: keyof VolunteerOpportunitySettings,
    labelKey: string,
    descKey: string
  ) => (
    <div className="flex items-center justify-between">
      <div>
        <Label className="text-sm font-medium">{t(labelKey)}</Label>
        <p className="text-xs text-muted-foreground mt-0.5">{t(descKey)}</p>
      </div>
      <Switch
        checked={settings[key] as boolean}
        onCheckedChange={(v) =>
          onUpdate(key, v as VolunteerOpportunitySettings[typeof key])
        }
      />
    </div>
  );

  return (
    <>
      {toggleRow(
        "volunteering_enabled",
        "volunteering.settings.volunteering_enabled_label",
        "volunteering.settings.volunteering_enabled_desc"
      )}
      <Separator />
      {toggleRow("enforce_capacity", "volunteering.settings.enforce_capacity_label", "volunteering.settings.enforce_capacity_desc")}
      {toggleRow("allow_waitlist", "volunteering.settings.allow_waitlist_label", "volunteering.settings.allow_waitlist_desc")}
      {toggleRow("require_approval", "volunteering.settings.require_approval_label", "volunteering.settings.require_approval_desc")}
      {toggleRow("allow_multiple_active_per_member", "volunteering.settings.allow_multiple_active_per_member_label", "volunteering.settings.allow_multiple_active_per_member_desc")}
      {toggleRow("allow_self_withdrawal", "volunteering.settings.allow_self_withdrawal_label", "volunteering.settings.allow_self_withdrawal_desc")}
      {toggleRow("auto_close_after_end_date", "volunteering.settings.auto_close_after_end_date_label", "volunteering.settings.auto_close_after_end_date_desc")}
      {toggleRow("notify_coordinator_on_enrollment", "volunteering.settings.notify_coordinator_on_enrollment_label", "volunteering.settings.notify_coordinator_on_enrollment_desc")}
      <Separator />
    </>
  );
}

