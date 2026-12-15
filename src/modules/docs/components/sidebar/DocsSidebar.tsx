"use client";

import Link from "next/link";
import { House, ListFilter } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import type { DocNavItem } from "@/modules/docs/types";
import { DocsSidebarGroup } from "./DocsSidebarGroup";
import { useDocsSidebar } from "./useDocsSidebar";

interface DocsSidebarProps {
  items: DocNavItem[];
  onNavigate?: () => void;
  className?: string;
}

export function DocsSidebar({ items, onNavigate, className }: DocsSidebarProps) {
  const { locale, t } = useTranslation();
  const docsBase = `/${locale}/docs`;
  const s = useDocsSidebar(items, docsBase);

  return (
    <ScrollArea className={cn("h-full", className)}>
      <nav aria-label={t("docs.nav.label")} className="flex flex-col gap-3 px-4 py-5">
        <InputGroup className="h-9">
          <InputGroupAddon><ListFilter /></InputGroupAddon>
          <InputGroupInput
            value={s.query}
            onChange={(e) => s.setQuery(e.target.value)}
            placeholder={t("docs.nav.filter_placeholder")}
            aria-label={t("docs.nav.filter_label")}
          />
        </InputGroup>
        <Link
          href={docsBase}
          onClick={onNavigate}
          aria-current={s.isHome ? "page" : undefined}
          className={cn(
            "flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium transition-colors",
            s.isHome ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground",
          )}
        >
          <House className="size-4 shrink-0" />
          {t("docs.nav.home")}
        </Link>
        <div className="flex flex-col gap-0.5">
          {s.groups.map((group) => (
            <DocsSidebarGroup
              key={group.category}
              category={group.category}
              items={group.shown}
              total={group.all.length}
              open={s.isOpen(group.category)}
              onOpenChange={(value) => s.setOpen(group.category, value)}
              activeSlug={s.activeSlug}
              onNavigate={onNavigate}
            />
          ))}
        </div>
        {s.groups.length === 0 && (
          <p className="px-2.5 text-sm text-muted-foreground">{t("docs.nav.no_results", { search: s.query })}</p>
        )}
      </nav>
    </ScrollArea>
  );
}
