import { useState, useEffect, useCallback } from 'react';
import { configManager } from '@/services/configManager';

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
      const churchConfig = await configManager.getChurchConfig();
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
      const success = await configManager.setMultiple(newConfig);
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
    configManager.clearCache();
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
      const servicesConfig = await configManager.getServicesConfig();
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
      const success = await configManager.setMultiple(newConfig);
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
    clearCache: () => configManager.clearCache()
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
      const systemConfig = await configManager.getSystemConfig();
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
      const success = await configManager.setMultiple(newConfig);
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
    clearCache: () => configManager.clearCache()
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
      let configValue;

      switch (type) {
        case 'string':
          configValue = await configManager.getString(key);
          break;
        case 'number':
          configValue = await configManager.getNumber(key);
          break;
        case 'boolean':
          configValue = await configManager.getBoolean(key);
          break;
        case 'json':
          configValue = await configManager.getJson(key);
          break;
        default:
          configValue = await configManager.getString(key);
      }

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
      const success = await configManager.set(key, newValue);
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
      const configurations = await configManager.getMultiple(keys);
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
      const success = await configManager.setMultiple(newConfig);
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
    clearCache: () => configManager.clearCache()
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
      // Importar dinámicamente para evitar dependencias circulares
      const { ChurchConfigUtils } = await import('@/services/churchConfigUtils');
      const result = await ChurchConfigUtils.validateChurchSetup();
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