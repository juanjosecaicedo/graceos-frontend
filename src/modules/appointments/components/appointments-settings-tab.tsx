"use client";

import { useMemo, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Loader2, Save } from "lucide-react";
import { AppointmentSettings } from "@/modules/appointments/types";
import { useAppointmentSettings } from "../hooks/useAppointmentsQueries";
import { useAppointmentSettingsMutation } from "../hooks/useAppointmentSettingsMutation";
import { useTranslation } from "@/context/i18n-context";
import { AppointmentSettingsAdvanceFields } from "./appointment-settings-advance-fields";
import { AppointmentSettingsWeekdays } from "./appointment-settings-weekdays";

const DEFAULT_SETTINGS: AppointmentSettings = {
  appointments_enabled: true, min_advance_hours: 2, max_advance_days: 30,
  allowed_weekdays: [1, 2, 3, 4, 5], max_appointments_per_day_per_member: 1,
  require_confirmation: true, cancellation_hours: 24, reminder_hours: 24,
};

export function AppointmentsSettingsTab() {
  const { t } = useTranslation();
  const { data, isLoading } = useAppointmentSettings();
  const { updateSettings, isPending } = useAppointmentSettingsMutation();
  const [settings, setSettings] = useState<AppointmentSettings>(DEFAULT_SETTINGS);

  const weekdays = useMemo(() => Array.from({ length: 7 }, (_, i) => ({
    value: i, label: t(`appointments.settings.weekdays.${i}`),
  })), [t]);

  const [prevData, setPrevData] = useState(data);
  if (data && data !== prevData) {
    setPrevData(data);
    setSettings(data);
  }

  const set = <K extends keyof AppointmentSettings>(k: K, v: AppointmentSettings[K]) =>
    setSettings((prev) => ({ ...prev, [k]: v }));

  const toggleWeekday = (d: number) => {
    const cur = settings.allowed_weekdays;
    const next = cur.includes(d) ? cur.filter((item) => item !== d) : [...cur, d].sort((a, b) => a - b);
    set("allowed_weekdays", next);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("appointments.settings.title")}</CardTitle>
        <CardDescription>{t("appointments.settings.description")}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <Label className="text-sm font-medium">{t("appointments.settings.enabled_label")}</Label>
            <p className="text-xs text-muted-foreground mt-0.5">{t("appointments.settings.enabled_desc")}</p>
          </div>
          <Switch checked={settings.appointments_enabled} onCheckedChange={(v) => set("appointments_enabled", v)} />
        </div>

        <AppointmentSettingsAdvanceFields settings={settings} set={set} t={t} />
        <AppointmentSettingsWeekdays settings={settings} set={set} toggleWeekday={toggleWeekday} weekdays={weekdays} t={t} />

        <div className="pt-2 flex justify-end">
          <Button onClick={() => updateSettings.mutateAsync(settings)} disabled={isPending}>
            {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
            {t("appointments.settings.save_button")}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
