"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Bell } from "lucide-react";
import { NotificationSettings } from "../types";
import { useTranslation } from "@/context/i18n-context";
import { NotificationToggleRow } from "./notifications/NotificationToggleRow";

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
        <CardDescription>{t("settings.notifications.description")}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <NotificationToggleRow
            label={t("settings.notifications.email_label")}
            description={t("settings.notifications.email_description")}
            checked={settings.notifications_email_enabled}
            onCheckedChange={(checked) =>
              onChange({ ...settings, notifications_email_enabled: checked })
            }
          />

          <Separator className="hidden" />

          <NotificationToggleRow
            className="hidden"
            label={t("settings.notifications.sms_label")}
            description={t("settings.notifications.sms_description")}
            checked={settings.notifications_sms_enabled}
            onCheckedChange={(checked) =>
              onChange({ ...settings, notifications_sms_enabled: checked })
            }
          />

          <Separator />

          <NotificationToggleRow
            label={t("settings.notifications.whatsapp_label")}
            description={t("settings.notifications.whatsapp_description")}
            checked={settings.notifications_whatsapp_enabled}
            onCheckedChange={(checked) =>
              onChange({ ...settings, notifications_whatsapp_enabled: checked })
            }
          />
        </div>

        <Button onClick={onSave}>{t("common.save")}</Button>
      </CardContent>
    </Card>
  );
}
