"use client";

import { Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useTranslation } from "@/context/i18n-context";
import type { SecuritySettings } from "../types";
import { SecuritySessionFields } from "./security/SecuritySessionFields";
import { SecurityAuditFields } from "./security/SecurityAuditFields";

interface SecuritySettingsTabProps {
  settings: SecuritySettings;
  onChange: (settings: SecuritySettings) => void;
  onSave: () => void;
}

export function SecuritySettingsTab({ settings, onChange, onSave }: SecuritySettingsTabProps) {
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
          <Separator />
          <SecuritySessionFields settings={settings} onChange={onChange} />
          <Separator />
          <SecurityAuditFields settings={settings} onChange={onChange} />
        </div>
        <Button onClick={onSave}>{t("common.save")}</Button>
      </CardContent>
    </Card>
  );
}
