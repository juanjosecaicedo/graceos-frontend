"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AppointmentSettings } from "@/modules/appointments/types";

interface Props {
  settings: AppointmentSettings;
  set: <K extends keyof AppointmentSettings>(key: K, value: AppointmentSettings[K]) => void;
  t: (key: string) => string;
}

export function AppointmentSettingsAdvanceFields({ settings, set, t }: Props) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
      <div className="space-y-2">
        <Label htmlFor="min_advance_hours">{t("appointments.settings.min_advance_hours_label")}</Label>
        <Input id="min_advance_hours" type="number" min={0} value={settings.min_advance_hours} onChange={(e) => set("min_advance_hours", Number(e.target.value))} />
        <p className="text-xs text-muted-foreground">{t("appointments.settings.min_advance_hours_desc")}</p>
      </div>
      <div className="space-y-2">
        <Label htmlFor="max_advance_days">{t("appointments.settings.max_advance_days_label")}</Label>
        <Input id="max_advance_days" type="number" min={1} value={settings.max_advance_days} onChange={(e) => set("max_advance_days", Number(e.target.value))} />
        <p className="text-xs text-muted-foreground">{t("appointments.settings.max_advance_days_desc")}</p>
      </div>
      <div className="space-y-2">
        <Label htmlFor="max_per_day">{t("appointments.settings.max_per_day_label")}</Label>
        <Input id="max_per_day" type="number" min={1} value={settings.max_appointments_per_day_per_member} onChange={(e) => set("max_appointments_per_day_per_member", Number(e.target.value))} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="cancellation_hours">{t("appointments.settings.cancellation_hours_label")}</Label>
        <Input id="cancellation_hours" type="number" min={0} value={settings.cancellation_hours} onChange={(e) => set("cancellation_hours", Number(e.target.value))} />
        <p className="text-xs text-muted-foreground">{t("appointments.settings.cancellation_hours_desc")}</p>
      </div>
      <div className="space-y-2">
        <Label htmlFor="reminder_hours">{t("appointments.settings.reminder_hours_label")}</Label>
        <Input id="reminder_hours" type="number" min={0} value={settings.reminder_hours} onChange={(e) => set("reminder_hours", Number(e.target.value))} />
      </div>
    </div>
  );
}

