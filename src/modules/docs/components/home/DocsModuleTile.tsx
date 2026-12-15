"use client";

import Link from "next/link";
import { useTranslation } from "@/context/i18n-context";
import { cn } from "@/lib/utils";
import { DocBadge } from "@/modules/docs/components/DocBadge";
import type { DocNavItem } from "@/modules/docs/types";

export function DocsModuleTile({ item }: { item: DocNavItem }) {
  const { locale } = useTranslation();
  const status = item.available ? item.status : "proximamente";

  return (
    <Link
      href={`/${locale}/docs/${item.slug}`}
      className={cn(
        "flex h-full flex-col gap-1.5 rounded-xl border bg-card px-4 py-3.5 transition-colors hover:border-primary/50 hover:bg-muted/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        !item.available && "opacity-70",
      )}
    >
      <span className="flex items-start justify-between gap-2">
        <span className="font-semibold leading-snug">{item.title}</span>
        {status !== "estable" && <DocBadge status={status} className="shrink-0" />}
      </span>
      <span className="text-sm leading-relaxed text-muted-foreground">{item.description}</span>
    </Link>
  );
}
