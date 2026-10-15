"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Bell } from "lucide-react";
import { NotificationSettings } from "../types";

import { useTranslation } from "@/context/i18n-context";

interface NotificationsSettingsTabProps {
  settings: NotificationSettings;
  onChange: (settings: NotificationSettings) => void;
  onSave: () => Promise<void>;
}

export function NotificationsSettingsTab({
  settings,
  onChange,
  onSave,
}: NotificationsSettingsTabProps) {
  const { t } = useTranslation();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Bell className="h-5 w-5" />
          <span>{t("settings.notifications.title")}</span>
        </CardTitle>
        <CardDescription>
          {t("settings.notifications.description")}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>{t("settings.notifications.email_label")}</Label>
              <p className="text-sm text-muted-foreground">
                {t("settings.notifications.email_description")}
              </p>
            </div>
            <Switch
              checked={settings.notifications_email_enabled}
              onCheckedChange={(checked) =>
                onChange({ ...settings, notifications_email_enabled: checked })
              }
            />
          </div>

          <Separator className="hidden" />

          <div className="hidden items-center justify-between">
            <div className="space-y-0.5">
              <Label>{t("settings.notifications.sms_label")}</Label>
              <p className="text-sm text-muted-foreground">
                {t("settings.notifications.sms_description")}
              </p>
            </div>
            <Switch
              checked={settings.notifications_sms_enabled}
              onCheckedChange={(checked) =>
                onChange({ ...settings, notifications_sms_enabled: checked })
              }
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>{t("settings.notifications.whatsapp_label")}</Label>
              <p className="text-sm text-muted-foreground">
                {t("settings.notifications.whatsapp_description")}
              </p>
            </div>
            <Switch
              checked={settings.notifications_whatsapp_enabled}
              onCheckedChange={(checked) =>
                onChange({
                  ...settings,
                  notifications_whatsapp_enabled: checked,
                })
              }
            />
          </div>
        </div>

        <Button onClick={onSave}>{t("common.save")}</Button>
      </CardContent>
    </Card>
  );
}
