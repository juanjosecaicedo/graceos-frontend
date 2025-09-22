"use client";

import React, { createContext, useContext, ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { settingsKeys } from "@/lib/cache/settings-keys";
import { settingsApi, type Settings as SettingsType } from "@/lib/api/settings";

interface SettingsContextType {
  settings: SettingsType;
  refreshSettings: () => Promise<void>;
  loading: boolean;
  get: <T = any>(key: string) => T | null;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export const SettingsProvider = ({ children }: { children: ReactNode }) => {
  const queryClient = useQueryClient();

  const { data, isLoading, isFetching } = useQuery({
    queryKey: settingsKeys.config(),
    queryFn: () => settingsApi.getConfig(),
    staleTime: 1000 * 60 * 5,
  });

  const extractSettings = (resp: any): SettingsType => {
    // Intentamos soportar múltiples formas: {data: {settings}}, {settings}, o plano
    if (resp?.data?.settings) return resp.data.settings as SettingsType;
    if (resp?.settings) return resp.settings as SettingsType;
    return (resp ?? {}) as SettingsType;
  };

  const settings: SettingsType = React.useMemo(() => extractSettings(data), [data]);

  const refreshSettings = async () => {
    await queryClient.invalidateQueries({ queryKey: settingsKeys.config() });
    await queryClient.refetchQueries({ queryKey: settingsKeys.config() });
  };

  const get = <T = any>(key: string): T | null => {
    return (settings?.[key] as T) ?? null;
  };

  return (
    <SettingsContext.Provider value={{ settings, refreshSettings, loading: isLoading || isFetching, get }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = (): SettingsContextType => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error("useSettings must be used within a SettingsProvider");
  }
  return context;
};