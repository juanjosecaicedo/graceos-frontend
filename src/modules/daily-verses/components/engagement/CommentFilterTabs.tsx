"use client";

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTranslation } from "@/context/i18n-context";

export type CommentFilter = "all" | "visible" | "hidden";

const FILTERS: CommentFilter[] = ["all", "visible", "hidden"];

interface Props {
  value: CommentFilter;
  onChange: (value: CommentFilter) => void;
}

export function CommentFilterTabs({ value, onChange }: Props) {
  const { t } = useTranslation();

  return (
    <Tabs value={value} onValueChange={(next) => onChange(next as CommentFilter)}>
      <TabsList>
        {FILTERS.map((filter) => (
          <TabsTrigger key={filter} value={filter}>
            {t(`daily_verse.engagement.filter_${filter}`)}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
