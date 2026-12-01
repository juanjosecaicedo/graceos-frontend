"use client";

import { MapPin } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";

interface EventAutoAttendanceSettingCardProps {
  enabled: boolean;
  radiusMeters: number;
  earlyArrivalMinutes: number;
  servicesEnabled: boolean;
  eventsEnabled: boolean;
  onEnabledChange: (checked: boolean) => void;
  onRadiusChange: (radius: number) => void;
  onEarlyArrivalChange: (minutes: number) => void;
  onServicesEnabledChange: (checked: boolean) => void;
  onEventsEnabledChange: (checked: boolean) => void;
  t: (key: string) => string;
}

export function EventAutoAttendanceSettingCard({
  enabled, radiusMeters, earlyArrivalMinutes, servicesEnabled, eventsEnabled,
  onEnabledChange, onRadiusChange, onEarlyArrivalChange, onServicesEnabledChange, onEventsEnabledChange, t,
}: EventAutoAttendanceSettingCardProps) {
  return (
    <div className="rounded-lg border p-4 shadow-2xs space-y-4">
      <div className="flex flex-row items-center justify-between">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-emerald-600" />
            <Label className="text-base font-semibold">{t("events.settings.auto_attendance_title")}</Label>
          </div>
          <p className="text-sm text-muted-foreground">{t("events.settings.auto_attendance_description")}</p>
        </div>
        <Switch checked={enabled} onCheckedChange={onEnabledChange} />
      </div>

      {enabled && (
        <div className="pt-3 border-t border-border/50 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="auto_attendance_radius" className="text-sm font-medium">{t("events.settings.auto_attendance_radius")}</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="auto_attendance_radius" type="number" min="10" max="10000" step="10" value={radiusMeters}
                  onChange={(e) => onRadiusChange(Math.max(10, Math.min(10000, parseInt(e.target.value) || 100)))}
                />
                <span className="text-sm text-muted-foreground whitespace-nowrap">{t("events.settings.meters_unit")}</span>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="auto_attendance_early_minutes" className="text-sm font-medium">{t("events.settings.auto_attendance_early_minutes")}</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="auto_attendance_early_minutes" type="number" min="0" max="240" step="5" value={earlyArrivalMinutes}
                  onChange={(e) => onEarlyArrivalChange(Math.max(0, Math.min(240, parseInt(e.target.value) || 0)))}
                />
                <span className="text-sm text-muted-foreground whitespace-nowrap">{t("events.settings.minutes_before_unit")}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div className="flex items-center justify-between rounded-md border bg-muted/20 p-3">
              <div className="space-y-0.5 pr-2">
                <Label className="text-sm font-medium">{t("events.settings.auto_attendance_services")}</Label>
                <p className="text-xs text-muted-foreground">{t("events.settings.auto_attendance_services_desc")}</p>
              </div>
              <Switch checked={servicesEnabled} onCheckedChange={onServicesEnabledChange} />
            </div>
            <div className="flex items-center justify-between rounded-md border bg-muted/20 p-3">
              <div className="space-y-0.5 pr-2">
                <Label className="text-sm font-medium">{t("events.settings.auto_attendance_events")}</Label>
                <p className="text-xs text-muted-foreground">{t("events.settings.auto_attendance_events_desc")}</p>
              </div>
              <Switch checked={eventsEnabled} onCheckedChange={onEventsEnabledChange} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
