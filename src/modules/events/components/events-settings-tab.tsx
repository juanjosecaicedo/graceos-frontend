"use client";

import { useState, useEffect } from "react";
import { useEventsSettings } from "@/modules/events/hooks/useEventsSettings";
import { useTranslation } from "@/context/i18n-context";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Calendar, Bell, Users, CheckCircle2, ShieldCheck } from "lucide-react";

export function EventsSettingsTab() {
  const { t } = useTranslation();
  const { settings, isLoading, isSaving, saveSettings } = useEventsSettings();

  const [formData, setFormData] = useState(settings);

  useEffect(() => {
    if (settings) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFormData(settings);
    }
  }, [settings]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveSettings(formData);
  };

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
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card className="border border-border/80 shadow-xs">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-primary" />
            <CardTitle>{t("events.settings.title")}</CardTitle>
          </div>
          <CardDescription>{t("events.settings.description")}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex flex-row items-center justify-between rounded-lg border p-4 shadow-2xs">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                <Label className="text-base font-semibold">
                  {t("events.settings.enable_module")}
                </Label>
              </div>
              <p className="text-sm text-muted-foreground">
                {t("events.settings.enable_module_description")}
              </p>
            </div>
            <Switch
              checked={formData.events_enabled}
              onCheckedChange={(checked) =>
                setFormData((prev) => ({ ...prev, events_enabled: checked }))
              }
            />
          </div>

          <div className="flex flex-row items-center justify-between rounded-lg border p-4 shadow-2xs">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-blue-600" />
                <Label className="text-base font-semibold">
                  {t("events.settings.allow_public_registration")}
                </Label>
              </div>
              <p className="text-sm text-muted-foreground">
                {t("events.settings.allow_public_registration_description")}
              </p>
            </div>
            <Switch
              checked={formData.events_allow_public_registration}
              onCheckedChange={(checked) =>
                setFormData((prev) => ({
                  ...prev,
                  events_allow_public_registration: checked,
                }))
              }
            />
          </div>

          <div className="flex flex-row items-center justify-between rounded-lg border p-4 shadow-2xs">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-purple-600" />
                <Label className="text-base font-semibold">
                  {t("events.settings.allow_guest_registration")}
                </Label>
              </div>
              <p className="text-sm text-muted-foreground">
                {t("events.settings.allow_guest_registration_description")}
              </p>
            </div>
            <Switch
              checked={formData.events_allow_guest_registration}
              onCheckedChange={(checked) =>
                setFormData((prev) => ({
                  ...prev,
                  events_allow_guest_registration: checked,
                }))
              }
            />
          </div>

          <div className="flex flex-row items-center justify-between rounded-lg border p-4 shadow-2xs">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-indigo-600" />
                <Label className="text-base font-semibold">
                  {t("events.settings.auto_confirm_free")}
                </Label>
              </div>
              <p className="text-sm text-muted-foreground">
                {t("events.settings.auto_confirm_free_description")}
              </p>
            </div>
            <Switch
              checked={formData.events_auto_confirm_free}
              onCheckedChange={(checked) =>
                setFormData((prev) => ({
                  ...prev,
                  events_auto_confirm_free: checked,
                }))
              }
            />
          </div>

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
              <Switch
                checked={formData.events_send_reminders}
                onCheckedChange={(checked) =>
                  setFormData((prev) => ({ ...prev, events_send_reminders: checked }))
                }
              />
            </div>

            {formData.events_send_reminders && (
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
                    value={formData.events_reminder_days_before}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        events_reminder_days_before: Math.max(
                          1,
                          parseInt(e.target.value) || 1,
                        ),
                      }))
                    }
                  />
                  <span className="text-sm text-muted-foreground whitespace-nowrap">
                    {t("events.settings.days_before")}
                  </span>
                </div>
              </div>
            )}
          </div>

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
