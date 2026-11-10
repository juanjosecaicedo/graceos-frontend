"use client";

import { Bell } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";

interface EventRemindersSettingCardProps {
  enabled: boolean;
  daysBefore: number;
  onEnabledChange: (checked: boolean) => void;
  onDaysChange: (days: number) => void;
  t: (key: string) => string;
}

export function EventRemindersSettingCard({
  enabled,
  daysBefore,
  onEnabledChange,
  onDaysChange,
  t,
}: EventRemindersSettingCardProps) {
  return (
    <div className="rounded-lg border p-4 shadow-2xs space-y-4">
      <div className="flex flex-row items-center justify-between">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-amber-600" />
            <Label className="text-base font-semibold">
              {t("events.settings.send_reminders")}
            </Label>
          </div>
          <p className="text-sm text-muted-foreground">
            {t("events.settings.send_reminders_description")}
          </p>
        </div>
        <Switch checked={enabled} onCheckedChange={onEnabledChange} />
      </div>

      {enabled && (
        <div className="pt-3 border-t border-border/50 max-w-xs space-y-2">
          <Label htmlFor="reminder_days" className="text-sm font-medium">
            {t("events.settings.reminder_days_before")}
          </Label>
          <div className="flex items-center gap-2">
            <Input
              id="reminder_days"
              type="number"
              min="1"
              max="30"
              value={daysBefore}
              onChange={(e) => onDaysChange(Math.max(1, parseInt(e.target.value) || 1))}
            />
            <span className="text-sm text-muted-foreground whitespace-nowrap">
              {t("events.settings.days_before")}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
