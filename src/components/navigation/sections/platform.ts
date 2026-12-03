import { BarChart3, BookMarked, BookOpen, Globe, Settings } from "lucide-react";
import type { NavSection, NavSubItem } from "../types";

const systemItem = (key: string, url: string, icon: NavSubItem["icon"], permissions: string[]): NavSubItem => ({
  title: `sidebar.items.${key}`,
  url,
  icon,
  permissions,
  allowSystem: true,
});

export const platformSection: NavSection = {
  title: "sidebar.sections.platform",
  items: [
    {
      title: "sidebar.items.daily_verses_group",
      icon: Globe,
      allowSystem: true,
      items: [
        systemItem("daily_verses", "/platform/daily-verses", BookOpen, [
          "daily_verses.view",
          "daily_verses.assign",
        ]),
        systemItem("daily_verses_stats", "/platform/daily-verses/stats", BarChart3, [
          "daily_verses.stats",
        ]),
        systemItem("daily_verses_fallback", "/platform/daily-verses/fallback-verses", BookMarked, [
          "daily_verses.view",
          "daily_verses.settings",
        ]),
        systemItem("daily_verses_settings", "/platform/daily-verses/settings", Settings, [
          "daily_verses.settings",
        ]),
      ],
    },
  ],
};
