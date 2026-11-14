"use client";

import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import type { DocNavItem } from "@/modules/docs/types";

interface DocsPrevNextProps {
  prev: DocNavItem | null;
  next: DocNavItem | null;
}

export function DocsPrevNext({ prev, next }: DocsPrevNextProps) {
  const { locale, t } = useTranslation();

  if (!prev && !next) {
    return null;
  }

  return (
    <nav
      aria-label={`${t("docs.nav.previous")} / ${t("docs.nav.next")}`}
      className="mt-10 grid grid-cols-1 gap-3 border-t pt-6 sm:grid-cols-2"
    >
      <div>
        {prev && (
          <Link
            href={`/${locale}/docs/${prev.slug}`}
            className="group flex flex-col gap-1 rounded-lg border p-4 transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <ChevronLeft className="size-3.5 transition-transform group-hover:-translate-x-0.5" />
              <span>{t("docs.nav.previous")}</span>
            </span>
            <span className="font-medium text-foreground">{prev.title}</span>
          </Link>
        )}
      </div>

      <div>
        {next && (
          <Link
            href={`/${locale}/docs/${next.slug}`}
            className="group flex flex-col items-end gap-1 rounded-lg border p-4 text-right transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <span>{t("docs.nav.next")}</span>
              <ChevronRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
            </span>
            <span className="font-medium text-foreground">{next.title}</span>
          </Link>
        )}
      </div>
    </nav>
  );
}
