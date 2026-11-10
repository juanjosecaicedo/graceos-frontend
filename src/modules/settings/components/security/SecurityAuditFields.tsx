"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { useTranslation } from "@/context/i18n-context";
import type { SecuritySettings } from "../../types";

interface Props {
  settings: SecuritySettings;
  onChange: (settings: SecuritySettings) => void;
}

export function SecurityAuditFields({ settings, onChange }: Props) {
  const { t } = useTranslation();

  return (
    <>
      <div className="flex items-center justify-between">
        <div className="space-y-0.5">
          <Label htmlFor="auditLog">{t("settings.security.audit_log_label")}</Label>
          <p className="text-sm text-muted-foreground">{t("settings.security.audit_log_description")}</p>
        </div>
        <Switch id="auditLog" checked={settings.auditLog} onCheckedChange={(checked) => onChange({ ...settings, auditLog: checked })} />
      </div>

      <Separator />

      <div className="flex items-center justify-between">
        <div className="space-y-0.5">
          <Label htmlFor="auditLogPurgeEnabled">{t("settings.security.audit_log_purge_enabled_label")}</Label>
          <p className="text-sm text-muted-foreground">{t("settings.security.audit_log_purge_enabled_description")}</p>
        </div>
        <Switch id="auditLogPurgeEnabled" checked={settings.auditLogPurgeEnabled} onCheckedChange={(checked) => onChange({ ...settings, auditLogPurgeEnabled: checked })} />
      </div>

      <Separator />

      <div className="space-y-2">
        <Label htmlFor="auditLogRetentionDays">{t("settings.security.audit_log_retention_days_label")}</Label>
        <Input
          id="auditLogRetentionDays"
          type="number"
          value={settings.auditLogRetentionDays}
          onChange={(e) => onChange({ ...settings, auditLogRetentionDays: Number.parseInt(e.target.value) })}
          className="w-32"
        />
      </div>
    </>
  );
}
