import { useState, useEffect, useCallback } from 'react';
import {
  getChurchConfigAction,
  getServicesConfigAction,
  getSystemConfigAction,
  getConfigValueAction,
  getMultipleConfigsAction,
  setMultipleConfigsAction,
  setConfigValueAction,
  clearConfigCacheAction,
  validateChurchSetupAction
} from '@/actions/config';

export interface ConfigHookResult {
  config: Record<string, any> | null;
  loading: boolean;
  error: string | null;
  updateConfig: (newConfig: Record<string, any>) => Promise<boolean>;
  reload: () => Promise<void>;
  clearCache: () => void;
}

/**
 * Hook personalizado para gestionar la configuración de la iglesia
 */
export function useChurchConfig(): ConfigHookResult {
  const [config, setConfig] = useState<Record<string, any> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadConfig = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const churchConfig = await getChurchConfigAction();
      setConfig(churchConfig);
    } catch (err) {
      console.error('Error loading church config:', err);
      setError(err instanceof Error ? err.message : 'Error desconocido');
    } finally {
      setLoading(false);
    }
  }, []);

  const updateConfig = useCallback(async (newConfig: Record<string, any>): Promise<boolean> => {
    try {
      setError(null);
      const success = await setMultipleConfigsAction(newConfig);
      if (success) {
        setConfig(prev => ({ ...prev, ...newConfig }));
        return true;
      }
      throw new Error('Failed to update configuration');
    } catch (err) {
      console.error('Error updating config:', err);
      setError(err instanceof Error ? err.message : 'Error al actualizar configuración');
      return false;
    }
  }, []);

  const clearCache = useCallback(() => {
    clearConfigCacheAction();
  }, []);

  useEffect(() => {
    loadConfig();
  }, [loadConfig]);

  return {
    config,
    loading,
    error,
    updateConfig,
    reload: loadConfig,
    clearCache
  };
}

/**
 * Hook para configuraciones de servicios
 */
export function useServicesConfig(): ConfigHookResult {
  const [config, setConfig] = useState<Record<string, any> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadConfig = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const servicesConfig = await getServicesConfigAction();
      setConfig(servicesConfig);
    } catch (err) {
      console.error('Error loading services config:', err);
      setError(err instanceof Error ? err.message : 'Error desconocido');
    } finally {
      setLoading(false);
    }
  }, []);

  const updateConfig = useCallback(async (newConfig: Record<string, any>): Promise<boolean> => {
    try {
      setError(null);
      const success = await setMultipleConfigsAction(newConfig);
      if (success) {
        setConfig(prev => ({ ...prev, ...newConfig }));
        return true;
      }
      throw new Error('Failed to update services configuration');
    } catch (err) {
      console.error('Error updating services config:', err);
      setError(err instanceof Error ? err.message : 'Error al actualizar configuración de servicios');
      return false;
    }
  }, []);

  useEffect(() => {
    loadConfig();
  }, [loadConfig]);

  return {
    config,
    loading,
    error,
    updateConfig,
    reload: loadConfig,
    clearCache: () => clearConfigCacheAction()
  };
}

/**
 * Hook para configuraciones del sistema
 */
export function useSystemConfig(): ConfigHookResult {
  const [config, setConfig] = useState<Record<string, any> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadConfig = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const systemConfig = await getSystemConfigAction();
      setConfig(systemConfig);
    } catch (err) {
      console.error('Error loading system config:', err);
      setError(err instanceof Error ? err.message : 'Error desconocido');
    } finally {
      setLoading(false);
    }
  }, []);

  const updateConfig = useCallback(async (newConfig: Record<string, any>): Promise<boolean> => {
    try {
      setError(null);
      const success = await setMultipleConfigsAction(newConfig);
      if (success) {
        setConfig(prev => ({ ...prev, ...newConfig }));
        return true;
      }
      throw new Error('Failed to update system configuration');
    } catch (err) {
      console.error('Error updating system config:', err);
      setError(err instanceof Error ? err.message : 'Error al actualizar configuración del sistema');
      return false;
    }
  }, []);

  useEffect(() => {
    loadConfig();
  }, [loadConfig]);

  return {
    config,
    loading,
    error,
    updateConfig,
    reload: loadConfig,
    clearCache: () => clearConfigCacheAction()
  };
}

/**
 * Hook para una configuración específica con tipo seguro
 */
export function useConfigValue<T>(
  key: string,
  type: 'string' | 'number' | 'boolean' | 'json'
): {
  value: T | null;
  loading: boolean;
  error: string | null;
  updateValue: (newValue: T) => Promise<boolean>;
  reload: () => Promise<void>;
} {
  const [value, setValue] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadValue = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      let configValue = await getConfigValueAction(key, type);

      setValue(configValue as T);
    } catch (err) {
      console.error(`Error loading config value ${key}:`, err);
      setError(err instanceof Error ? err.message : 'Error desconocido');
    } finally {
      setLoading(false);
    }
  }, [key, type]);

  const updateValue = useCallback(async (newValue: T): Promise<boolean> => {
    try {
      setError(null);
      const success = await setConfigValueAction(key, newValue);
      if (success) {
        setValue(newValue);
        return true;
      }
      throw new Error(`Failed to update config value ${key}`);
    } catch (err) {
      console.error(`Error updating config value ${key}:`, err);
      setError(err instanceof Error ? err.message : `Error al actualizar ${key}`);
      return false;
    }
  }, [key]);

  useEffect(() => {
    loadValue();
  }, [loadValue]);

  return {
    value,
    loading,
    error,
    updateValue,
    reload: loadValue
  };
}

/**
 * Hook para múltiples configuraciones
 */
export function useMultipleConfigs(keys: string[]): ConfigHookResult {
  const [config, setConfig] = useState<Record<string, any> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadConfig = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const configurations = await getMultipleConfigsAction(keys);
      setConfig(configurations);
    } catch (err) {
      console.error('Error loading multiple configs:', err);
      setError(err instanceof Error ? err.message : 'Error desconocido');
    } finally {
      setLoading(false);
    }
  }, [keys]);

  const updateConfig = useCallback(async (newConfig: Record<string, any>): Promise<boolean> => {
    try {
      setError(null);
      const success = await setMultipleConfigsAction(newConfig);
      if (success) {
        setConfig(prev => ({ ...prev, ...newConfig }));
        return true;
      }
      throw new Error('Failed to update configurations');
    } catch (err) {
      console.error('Error updating multiple configs:', err);
      setError(err instanceof Error ? err.message : 'Error al actualizar configuraciones');
      return false;
    }
  }, []);

  useEffect(() => {
    loadConfig();
  }, [loadConfig]);

  return {
    config,
    loading,
    error,
    updateConfig,
    reload: loadConfig,
    clearCache: () => clearConfigCacheAction()
  };
}

/**
 * Hook para configuraciones con validación en tiempo real
 */
export function useConfigWithValidation() {
  const [validation, setValidation] = useState<{
    isComplete: boolean;
    missingFields: string[];
    warnings: string[];
  } | null>(null);
  const [validationLoading, setValidationLoading] = useState(false);

  const validateConfiguration = useCallback(async () => {
    setValidationLoading(true);
    try {
      const result = await validateChurchSetupAction();
      setValidation(result);
      return result;
    } catch (error) {
      console.error('Error validating configuration:', error);
      return null;
    } finally {
      setValidationLoading(false);
    }
  }, []);

  useEffect(() => {
    validateConfiguration();
  }, [validateConfiguration]);

  return {
    validation,
    validationLoading,
    revalidate: validateConfiguration
  };
}