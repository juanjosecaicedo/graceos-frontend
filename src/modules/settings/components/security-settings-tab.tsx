"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Shield } from "lucide-react";
import { SecuritySettings } from "../types";

import { useTranslation } from "@/context/i18n-context";

interface SecuritySettingsTabProps {
  settings: SecuritySettings;
  onChange: (settings: SecuritySettings) => void;
  onSave: () => void;
}

export function SecuritySettingsTab({
  settings,
  onChange,
  onSave,
}: SecuritySettingsTabProps) {
  const { t } = useTranslation();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Shield className="h-5 w-5" />
          <span>{t("settings.security.title")}</span>
        </CardTitle>
        <CardDescription>{t("settings.security.description")}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          {/**<div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>{t("settings.security.two_factor_label")}</Label>
              <p className="text-sm text-muted-foreground">{t("settings.security.two_factor_description")}</p>
            </div>
            <Switch
              checked={settings.twoFactorAuth}
              onCheckedChange={(checked) => onChange({ ...settings, twoFactorAuth: checked })}
            />
          </div>*/}

          <Separator />

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="sessionTimeout">
                {t("settings.security.session_timeout_label")}
              </Label>
              <Input
                id="sessionTimeout"
                type="number"
                value={settings.sessionTimeout}
                onChange={(e) =>
                  onChange({
                    ...settings,
                    sessionTimeout: Number.parseInt(e.target.value),
                  })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="passwordExpiry">
                {t("settings.security.password_expiry_label")}
              </Label>
              <Input
                id="passwordExpiry"
                type="number"
                value={settings.passwordExpiry}
                onChange={(e) =>
                  onChange({
                    ...settings,
                    passwordExpiry: Number.parseInt(e.target.value),
                  })
                }
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="loginAttempts">
              {t("settings.security.login_attempts_label")}
            </Label>
            <Input
              id="loginAttempts"
              type="number"
              value={settings.loginAttempts}
              onChange={(e) =>
                onChange({
                  ...settings,
                  loginAttempts: Number.parseInt(e.target.value),
                })
              }
              className="w-32"
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="auditLog">
                {t("settings.security.audit_log_label")}
              </Label>
              <p className="text-sm text-muted-foreground">
                {t("settings.security.audit_log_description")}
              </p>
            </div>
            <Switch
              id="auditLog"
              checked={settings.auditLog}
              onCheckedChange={(checked) =>
                onChange({ ...settings, auditLog: checked })
              }
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="auditLogPurgeEnabled">
                {t("settings.security.audit_log_purge_enabled_label")}
              </Label>
              <p className="text-sm text-muted-foreground">
                {t("settings.security.audit_log_purge_enabled_description")}
              </p>
            </div>
            <Switch
              id="auditLogPurgeEnabled"
              checked={settings.auditLogPurgeEnabled}
              onCheckedChange={(checked) =>
                onChange({ ...settings, auditLogPurgeEnabled: checked })
              }
            />
          </div>

          <Separator />

          <div className="space-y-2">
            <Label htmlFor="auditLogRetentionDays">
              {t("settings.security.audit_log_retention_days_label")}
            </Label>
            <Input
              id="auditLogRetentionDays"
              type="number"
              value={settings.auditLogRetentionDays}
              onChange={(e) =>
                onChange({
                  ...settings,
                  auditLogRetentionDays: Number.parseInt(e.target.value),
                })
              }
              className="w-32"
            />
          </div>
        </div>

        <Button onClick={onSave}>{t("common.save")}</Button>
      </CardContent>
    </Card>
  );
}
