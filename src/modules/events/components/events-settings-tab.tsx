"use client";

import { useState } from "react";
import { useEventsSettings } from "@/modules/events/hooks/useEventsSettings";
import { useTranslation } from "@/context/i18n-context";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar, Users, CheckCircle2, ShieldCheck } from "lucide-react";
import { EventsConfiguration } from "@/modules/events/types";
import { EventSettingSwitchRow } from "./settings/EventSettingSwitchRow";
import { EventRemindersSettingCard } from "./settings/EventRemindersSettingCard";
import { EventMobileVisibilityCard } from "./settings/EventMobileVisibilityCard";
import { EventAutoAttendanceSettingCard } from "./settings/EventAutoAttendanceSettingCard";

export function EventsSettingsTab() {
  const { t } = useTranslation();
  const { settings, isLoading, isSaving, saveSettings } = useEventsSettings();
  const [draft, setDraft] = useState<EventsConfiguration | null>(null);
  const formData = draft ?? settings;
  const updateField = <K extends keyof EventsConfiguration>(k: K, v: EventsConfiguration[K]) =>
    setDraft((prev) => ({ ...(prev ?? settings), [k]: v }));

  const switchRows: Array<{
    key: "events_enabled" | "events_allow_public_registration" | "events_allow_guest_registration" | "events_auto_confirm_free";
    icon: React.ReactNode;
    labelKey: string;
    descKey: string;
  }> = [
    { key: "events_enabled", icon: <ShieldCheck className="h-4 w-4 text-emerald-600" />, labelKey: "events.settings.enable_module", descKey: "events.settings.enable_module_description" },
    { key: "events_allow_public_registration", icon: <Users className="h-4 w-4 text-blue-600" />, labelKey: "events.settings.allow_public_registration", descKey: "events.settings.allow_public_registration_description" },
    { key: "events_allow_guest_registration", icon: <Users className="h-4 w-4 text-purple-600" />, labelKey: "events.settings.allow_guest_registration", descKey: "events.settings.allow_guest_registration_description" },
    { key: "events_auto_confirm_free", icon: <CheckCircle2 className="h-4 w-4 text-indigo-600" />, labelKey: "events.settings.auto_confirm_free", descKey: "events.settings.auto_confirm_free_description" },
  ];

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{t("events.settings.title")}</CardTitle>
          <CardDescription>{t("common.loading")}</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <form onSubmit={async (e) => { e.preventDefault(); await saveSettings(formData); }} className="space-y-6">
      <Card className="border border-border/80 shadow-xs">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-primary" />
            <CardTitle>{t("events.settings.title")}</CardTitle>
          </div>
          <CardDescription>{t("events.settings.description")}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {switchRows.map(({ key, icon, labelKey, descKey }) => (
            <EventSettingSwitchRow
              key={key} icon={icon} label={t(labelKey)} description={t(descKey)}
              checked={formData[key]} onCheckedChange={(v) => updateField(key, v)}
            />
          ))}
          <EventRemindersSettingCard
            enabled={formData.events_send_reminders} daysBefore={formData.events_reminder_days_before}
            onEnabledChange={(v) => updateField("events_send_reminders", v)}
            onDaysChange={(v) => updateField("events_reminder_days_before", v)} t={t}
          />
          <EventMobileVisibilityCard
            visibleStatuses={formData.events_mobile_visible_statuses ?? []}
            onChange={(v) => updateField("events_mobile_visible_statuses", v)} t={t}
          />
          <EventAutoAttendanceSettingCard
            enabled={formData.attendance_auto_enabled}
            radiusMeters={formData.attendance_auto_radius_meters}
            earlyArrivalMinutes={formData.attendance_auto_early_arrival_minutes}
            servicesEnabled={formData.attendance_auto_services_enabled}
            eventsEnabled={formData.attendance_auto_events_enabled}
            onEnabledChange={(v) => updateField("attendance_auto_enabled", v)}
            onRadiusChange={(v) => updateField("attendance_auto_radius_meters", v)}
            onEarlyArrivalChange={(v) => updateField("attendance_auto_early_arrival_minutes", v)}
            onServicesEnabledChange={(v) => updateField("attendance_auto_services_enabled", v)}
            onEventsEnabledChange={(v) => updateField("attendance_auto_events_enabled", v)}
            t={t}
          />
          <div className="flex justify-end pt-2">
            <Button type="submit" disabled={isSaving}>
              {isSaving ? t("events.settings.saving") : t("events.settings.save")}
            </Button>
          </div>
        </CardContent>
      </Card>
    </form>
  );
}
