"use client";

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTranslation } from "@/context/i18n-context";
import { SETTINGS_NAV_GROUPS, SettingsTabValue } from "../config/settings-nav";

interface SettingsSidebarNavProps {
  activeTab: SettingsTabValue;
  onTabChange: (value: SettingsTabValue) => void;
}

export function SettingsSidebarNav({
  activeTab,
  onTabChange,
}: SettingsSidebarNavProps) {
  const { t } = useTranslation();

  return (
    <aside className="lg:w-1/4 xl:w-1/5">
      <Tabs
        value={activeTab}
        onValueChange={(value) => onTabChange(value as SettingsTabValue)}
        orientation="vertical"
        className="w-full"
      >
        <div className="flex flex-col space-y-6">
          {SETTINGS_NAV_GROUPS.map((group) => (
            <div key={group.titleKey}>
              <h2 className="mb-3 px-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground/60">
                {t(group.titleKey)}
              </h2>
              <TabsList className="flex flex-col h-auto w-full items-stretch justify-start bg-transparent p-0 space-y-1">
                {group.items.map(({ value, icon: Icon, labelKey }) => (
                  <TabsTrigger
                    key={value}
                    value={value}
                    className="group justify-start px-4 py-2.5 h-auto w-full data-[state=active]:bg-primary/10 data-[state=active]:text-primary data-[state=active]:shadow-none hover:bg-muted transition-all border-l-2 border-transparent data-[state=active]:border-primary rounded-none rounded-r-md"
                  >
                    <Icon className="mr-3 h-4 w-4 transition-colors group-data-[state=active]:text-primary" />
                    <span className="font-medium">{t(labelKey)}</span>
                  </TabsTrigger>
                ))}
              </TabsList>
            </div>
          ))}
        </div>
      </Tabs>
    </aside>
  );
}
