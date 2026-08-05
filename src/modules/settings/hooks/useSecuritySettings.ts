"use client"

import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { SettingApi } from "@/lib/setting-api"
import { RawSecuritySettings, SECURITY_DEFAULT_VALUES, SECURITY_SETTINGS_KEYS, SecuritySettings } from "../types"
import { settingsKeys } from "../types/settings-keys"
import { useSaveSettings } from "./useSaveSettings"

export function useSecuritySettings() {
  const [settings, setSettings] = useState<SecuritySettings>(SECURITY_DEFAULT_VALUES)

  const { data, isLoading } = useQuery({
    queryKey: settingsKeys.security(),
    queryFn: async () => {
      const { data } = await SettingApi.getMultiple(SECURITY_SETTINGS_KEYS)
      return data as RawSecuritySettings
    },
  })

  const [prevData, setPrevData] = useState(data)
  if (data && data !== prevData) {
    setPrevData(data)
    setSettings({
      twoFactorAuth: data.security_two_factor_auth ?? false,
      sessionTimeout: data.security_session_timeout ?? 30,
      passwordExpiry: data.security_password_expiry ?? 90,
      loginAttempts: data.security_login_attempts ?? 5,
      auditLog: data.security_audit_log ?? true,
      auditLogPurgeEnabled: data.security_audit_log_purge_enabled ?? false,
      auditLogRetentionDays: data.security_audit_log_retention_days ?? 365,
    })
  }

  const saveMutation = useSaveSettings<Record<string, unknown>>(settingsKeys.security(), "settings.messages.security_updated")

  const onSave = async () => {
    await saveMutation.mutateAsync({
      security_two_factor_auth: settings.twoFactorAuth,
      security_session_timeout: settings.sessionTimeout,
      security_password_expiry: settings.passwordExpiry,
      security_login_attempts: settings.loginAttempts,
      security_audit_log: settings.auditLog,
      security_audit_log_purge_enabled: settings.auditLogPurgeEnabled,
      security_audit_log_retention_days: settings.auditLogRetentionDays,
    })
  }

  return { settings, onChange: setSettings, onSave, isLoading }
}
