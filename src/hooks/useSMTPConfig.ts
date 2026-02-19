import { useCallback, useEffect, useState } from "react";
import type { SMTPConfig } from "@/services/emailManager";
import { getSMTPSettingsAction, testSMTPConnectionAction } from "@/actions/email";
import { setMultipleConfigsAction } from "@/actions/config";

export function useSMTPConfig() {
  const [config, setConfig] = useState<SMTPConfig | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<'unknown' | 'connected' | 'error' | 'disabled'>('unknown');

  const loadConfig = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const smtpConfig = await getSMTPSettingsAction();
      setConfig(smtpConfig);

      // Probar conexión
      const testResult = await testSMTPConnectionAction();
      setConnectionStatus(testResult.configStatus as any);

      if (!testResult.success && testResult.error) {
        setError(testResult.error);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error cargando configuración SMTP');
      setConnectionStatus('error');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateConfig = useCallback(async (updates: Partial<SMTPConfig>) => {
    try {
      setIsLoading(true);

      const configUpdates: Record<string, any> = {};

      if (updates.host !== undefined) configUpdates['smtp.host'] = updates.host;
      if (updates.port !== undefined) configUpdates['smtp.port'] = updates.port;
      if (updates.secure !== undefined) configUpdates['smtp.secure'] = updates.secure;
      if (updates.auth?.user !== undefined) configUpdates['smtp.user'] = updates.auth.user;
      if (updates.auth?.pass !== undefined) configUpdates['smtp.password'] = updates.auth.pass;
      if (updates.from !== undefined) configUpdates['smtp.from_email'] = updates.from;
      if (updates.fromName !== undefined) configUpdates['smtp.from_name'] = updates.fromName;

      await setMultipleConfigsAction(configUpdates);
      await loadConfig(); // Recargar configuración

      return { success: true };
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error actualizando configuración';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setIsLoading(false);
    }
  }, [loadConfig]);

  const testConnection = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const result = await testSMTPConnectionAction();
      setConnectionStatus(result.configStatus as any);

      if (!result.success) {
        setError(result.error || 'Error de conexión');
      }

      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error probando conexión';
      setError(errorMessage);
      setConnectionStatus('error');
      return { success: false, error: errorMessage, configStatus: 'error' };
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadConfig();
  }, [loadConfig]);

  return {
    config,
    isLoading,
    error,
    connectionStatus,
    updateConfig,
    testConnection,
    reload: loadConfig
  };
}