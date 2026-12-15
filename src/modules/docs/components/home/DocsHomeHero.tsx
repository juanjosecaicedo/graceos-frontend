"use client";

import { Search } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import { DOCS_OPEN_SEARCH_EVENT } from "@/modules/docs/config/docs-categories";

export function DocsHomeHero() {
  const { t } = useTranslation();

  return (
    <header className="flex flex-col gap-3">
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{t("docs.home.welcome")}</h1>
      <p className="max-w-2xl text-base text-muted-foreground">{t("docs.home.description")}</p>
      <button
        type="button"
        onClick={() => window.dispatchEvent(new Event(DOCS_OPEN_SEARCH_EVENT))}
        className="mt-2 flex h-12 w-full max-w-xl items-center gap-3 rounded-xl border bg-background px-4 text-left text-muted-foreground shadow-2xs transition-colors hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Search className="size-5 shrink-0" />
        <span className="flex-1 truncate">{t("docs.home.search_placeholder")}</span>
        <kbd className="hidden rounded border bg-muted px-1.5 font-mono text-[11px] sm:inline">⌘K</kbd>
      </button>
    </header>
  );
}
