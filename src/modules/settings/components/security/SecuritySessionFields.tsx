"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useTranslation } from "@/context/i18n-context";
import type { SecuritySettings } from "../../types";

interface Props {
  settings: SecuritySettings;
  onChange: (settings: SecuritySettings) => void;
}

export function SecuritySessionFields({ settings, onChange }: Props) {
  const { t } = useTranslation();

  return (
    <>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="sessionTimeout">{t("settings.security.session_timeout_label")}</Label>
          <Input
            id="sessionTimeout"
            type="number"
            value={settings.sessionTimeout}
            onChange={(e) => onChange({ ...settings, sessionTimeout: Number.parseInt(e.target.value) })}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="passwordExpiry">{t("settings.security.password_expiry_label")}</Label>
          <Input
            id="passwordExpiry"
            type="number"
            value={settings.passwordExpiry}
            onChange={(e) => onChange({ ...settings, passwordExpiry: Number.parseInt(e.target.value) })}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="loginAttempts">{t("settings.security.login_attempts_label")}</Label>
        <Input
          id="loginAttempts"
          type="number"
          value={settings.loginAttempts}
          onChange={(e) => onChange({ ...settings, loginAttempts: Number.parseInt(e.target.value) })}
          className="w-32"
        />
      </div>
    </>
  );
}
