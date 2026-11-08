"use client";

import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { AppointmentSettings } from "@/modules/appointments/types";

interface Props {
  settings: AppointmentSettings;
  set: <K extends keyof AppointmentSettings>(key: K, value: AppointmentSettings[K]) => void;
  toggleWeekday: (day: number) => void;
  weekdays: Array<{ value: number; label: string }>;
  t: (key: string) => string;
}

export function AppointmentSettingsWeekdays({ settings, set, toggleWeekday, weekdays, t }: Props) {
  return (
    <>
      <div className="space-y-3">
        <Label>{t("appointments.settings.allowed_weekdays_label")}</Label>
        <div className="flex gap-3 flex-wrap">
          {weekdays.map((day) => (
            <div key={day.value} className="flex items-center gap-2">
              <Checkbox
                id={`day-${day.value}`}
                checked={settings.allowed_weekdays.includes(day.value)}
                onCheckedChange={() => toggleWeekday(day.value)}
              />
              <Label htmlFor={`day-${day.value}`} className="cursor-pointer font-normal">
                {day.label}
              </Label>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <Label className="text-sm font-medium">{t("appointments.settings.require_confirmation_label")}</Label>
          <p className="text-xs text-muted-foreground mt-0.5">
            {t("appointments.settings.require_confirmation_desc")}
          </p>
        </div>
        <Switch checked={settings.require_confirmation} onCheckedChange={(v) => set("require_confirmation", v)} />
      </div>
    </>
  );
}

