"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";
import { Layers, Sparkles, Calendar, Tag, Heart } from "lucide-react";

interface NewsCategorySidebarProps {
  filterCategory: string;
  onSelectCategory: (category: string) => void;
}

const CATEGORIES = [
  { key: "all", icon: Layers, iconClass: "text-primary", labelKey: "news.filters.all_categories" },
  { key: "announcement", icon: Sparkles, iconClass: "text-blue-500", labelKey: "news.categories.announcement" },
  { key: "event", icon: Calendar, iconClass: "text-purple-500", labelKey: "news.categories.event" },
  { key: "campaign", icon: Tag, iconClass: "text-orange-500", labelKey: "news.categories.campaign" },
  { key: "testimony", icon: Heart, iconClass: "text-emerald-500", labelKey: "news.categories.testimony" },
] as const;

export function NewsCategorySidebar({
  filterCategory,
  onSelectCategory,
}: NewsCategorySidebarProps) {
  const { t } = useTranslation();

  return (
    <Card className="border border-border/80 shadow-2xs p-2 flex flex-col gap-1">
      <span className="text-[11px] font-mono font-semibold text-muted-foreground px-3 py-1.5 uppercase tracking-wider">
        {t("news.sidebar.categories")}
      </span>

      {CATEGORIES.map(({ key, icon: Icon, iconClass, labelKey }) => (
        <Button
          key={key}
          variant={filterCategory === key ? "secondary" : "ghost"}
          size="sm"
          className="justify-start gap-2 text-xs font-medium"
          onClick={() => onSelectCategory(key)}
        >
          <Icon className={`size-4 ${iconClass}`} />
          <span>{t(labelKey)}</span>
        </Button>
      ))}
    </Card>
  );
}

