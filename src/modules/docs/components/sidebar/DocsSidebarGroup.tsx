"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useTranslation } from "@/context/i18n-context";
import { cn } from "@/lib/utils";
import { DOC_CATEGORY_ICONS } from "@/modules/docs/config/docs-categories";
import type { DocCategoryKey, DocNavItem } from "@/modules/docs/types";

interface Props {
  category: DocCategoryKey;
  items: DocNavItem[];
  total: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  activeSlug?: string;
  onNavigate?: () => void;
}

export function DocsSidebarGroup({ category, items, total, open, onOpenChange, activeSlug, onNavigate }: Props) {
  const { locale, t } = useTranslation();
  const Icon = DOC_CATEGORY_ICONS[category];

  return (
    <Collapsible open={open} onOpenChange={onOpenChange}>
      <CollapsibleTrigger className="group flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-sm font-semibold text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <Icon className="size-4 shrink-0 text-primary" />
        <span className="flex-1">{t(`docs.categories.${category}`)}</span>
        <span className="text-xs font-medium text-muted-foreground">{total}</span>
        <ChevronRight className="size-3.5 shrink-0 text-muted-foreground transition-transform group-data-[state=open]:rotate-90" />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <ul className="my-1 ml-[18px] space-y-0.5 border-l pl-2.5">
          {items.map((item) => {
            const active = item.slug === activeSlug;
            const badge = !item.available ? "proximamente" : item.status !== "estable" ? item.status : null;
            return (
              <li key={item.slug}>
                <Link
                  href={`/${locale}/docs/${item.slug}`}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex items-start justify-between gap-2 rounded-md px-2.5 py-1.5 text-sm leading-snug transition-colors",
                    active ? "bg-primary/10 font-medium text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground",
                    !item.available && "opacity-70",
                  )}
                >
                  <span>{item.title}</span>
                  {badge && (
                    <span className="mt-0.5 shrink-0 rounded-full bg-amber-500/15 px-1.5 text-[10px] font-semibold text-amber-800 dark:text-amber-200">
                      {t(`docs.badge.${badge}`)}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </CollapsibleContent>
    </Collapsible>
  );
}
