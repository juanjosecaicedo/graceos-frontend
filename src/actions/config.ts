'use server'

import { configManager } from '@/services/configManager';

export async function getChurchConfigAction() {
  return configManager.getChurchConfig();
}

export async function getServicesConfigAction() {
  return configManager.getServicesConfig();
}

export async function getSystemConfigAction() {
  return configManager.getSystemConfig();
}

export async function getConfigValueAction(key: string, type: 'string' | 'number' | 'boolean' | 'json') {
  switch (type) {
    case 'string': return configManager.getString(key);
    case 'number': return configManager.getNumber(key);
    case 'boolean': return configManager.getBoolean(key);
    case 'json': return configManager.getJson(key);
    default: return configManager.getString(key);
  }
}

export async function getMultipleConfigsAction(keys: string[]) {
  return configManager.getMultiple(keys);
}

export async function setMultipleConfigsAction(newConfig: Record<string, any>) {
  return configManager.setMultiple(newConfig);
}

export async function setConfigValueAction(key: string, value: any) {
  return configManager.set(key, value);
}

export async function clearConfigCacheAction() {
  configManager.clearCache();
}

export async function validateChurchSetupAction() {
  const { ChurchConfigUtils } = await import('@/services/churchConfigUtils');
  return ChurchConfigUtils.validateChurchSetup();
}
