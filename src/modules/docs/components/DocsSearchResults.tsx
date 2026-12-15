"use client";

import { FileText } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import { CommandEmpty, CommandGroup, CommandItem, CommandList } from "@/components/ui/command";
import type { DocSearchItem } from "@/modules/docs/types";

interface Props {
  items: DocSearchItem[];
  onSelect: (slug: string) => void;
}

export function DocsSearchResults({ items, onSelect }: Props) {
  const { t } = useTranslation();

  return (
    <CommandList>
      <CommandEmpty>{t("docs.search.empty")}</CommandEmpty>
      {items.length > 0 && (
        <CommandGroup heading={t("docs.search.group_modules")}>
          {items.map((item) => (
            <CommandItem key={item.slug} value={item.slug} onSelect={() => onSelect(item.slug)} className="flex items-start gap-2.5 py-2.5">
              <FileText className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate font-medium">{item.title}</span>
                  <span className="shrink-0 text-xs text-muted-foreground">{t(`docs.categories.${item.category}`)}</span>
                </div>
                <p className="truncate text-xs text-muted-foreground">{item.description}</p>
              </div>
            </CommandItem>
          ))}
        </CommandGroup>
      )}
    </CommandList>
  );
}
