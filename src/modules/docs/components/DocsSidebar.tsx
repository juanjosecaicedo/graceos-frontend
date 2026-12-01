"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";
import { DOC_CATEGORIES } from "@/modules/docs/config/docs-navigation";
import type { DocNavItem } from "@/modules/docs/types";

interface DocsSidebarProps {
  items: DocNavItem[];
  onNavigate?: () => void;
  className?: string;
}

export function DocsSidebar({ items, onNavigate, className }: DocsSidebarProps) {
  const pathname = usePathname();
  const { locale, t } = useTranslation();
  const docsBase = `/${locale}/docs`;
  const isHome = pathname === docsBase;

  return (
    <ScrollArea className={cn("h-full py-4", className)}>
      <nav aria-label={t("docs.title")} className="space-y-5 px-3">
        <Link
          href={docsBase}
          onClick={onNavigate}
          className={cn(
            "flex items-center gap-2 rounded-md px-2.5 py-1.5 text-sm font-medium transition-colors",
            isHome
              ? "bg-primary/10 text-primary"
              : "text-muted-foreground hover:bg-muted hover:text-foreground"
          )}
        >
          <BookOpen className="size-4 shrink-0" />
          <span>{t("docs.home.browse_modules")}</span>
        </Link>

        {DOC_CATEGORIES.map((category) => {
          const groupItems = items.filter((item) => item.category === category);
          if (groupItems.length === 0) return null;

          return (
            <div key={category} className="space-y-1">
              <h3 className="px-2.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {t(`docs.categories.${category}`)}
              </h3>
              <ul className="space-y-0.5">
                {groupItems.map((item) => {
                  const href = `${docsBase}/${item.slug}`;
                  const active = pathname === href;
                  const showStatus = !item.available || item.status !== "estable";

                  return (
                    <li key={item.slug}>
                      <Link
                        href={href}
                        onClick={onNavigate}
                        className={cn(
                          "flex items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-sm transition-colors",
                          active
                            ? "bg-primary/10 font-medium text-primary"
                            : "text-muted-foreground hover:bg-muted hover:text-foreground",
                          !item.available && "opacity-70"
                        )}
                      >
                        <span className="truncate">{item.title}</span>
                        {showStatus && (
                          <span className="shrink-0 rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                            {t(
                              !item.available
                                ? "docs.badge.proximamente"
                                : `docs.badge.${item.status}`
                            )}
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>
    </ScrollArea>
  );
}
