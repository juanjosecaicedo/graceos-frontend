"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import { Button } from "@/components/ui/button";
import { Command, CommandDialog, CommandInput } from "@/components/ui/command";
import { filterDocSearchItems } from "@/modules/docs/lib/search-docs";
import { DOCS_OPEN_SEARCH_EVENT } from "@/modules/docs/config/docs-categories";
import type { DocSearchItem } from "@/modules/docs/types";
import { DocsSearchResults } from "./DocsSearchResults";

interface DocsSearchProps {
  items: DocSearchItem[];
}

export function DocsSearch({ items }: DocsSearchProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const router = useRouter();
  const { locale, t } = useTranslation();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((prev) => !prev);
      }
    };
    // The search box on the docs home opens this same dialog.
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener(DOCS_OPEN_SEARCH_EVENT, onOpen);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener(DOCS_OPEN_SEARCH_EVENT, onOpen);
    };
  }, []);

  const filteredItems = useMemo(() => filterDocSearchItems(items, query), [items, query]);

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) setQuery("");
  };

  const handleSelect = (slug: string) => {
    handleOpenChange(false);
    router.push(`/${locale}/docs/${slug}`);
  };

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => handleOpenChange(true)}
        aria-label={t("docs.search.button")}
        className="w-9 justify-center gap-2 bg-muted/40 px-0 font-normal text-muted-foreground sm:w-full sm:max-w-md sm:justify-between sm:px-3"
      >
        <span className="flex items-center gap-2 truncate">
          <Search className="size-4 shrink-0" />
          <span className="hidden truncate sm:inline">{t("docs.search.placeholder")}</span>
        </span>
        <kbd className="pointer-events-none hidden h-5 select-none items-center gap-1 rounded border bg-background px-1.5 font-mono text-[10px] font-medium text-muted-foreground sm:inline-flex">
          ⌘K
        </kbd>
      </Button>

      <CommandDialog open={open} onOpenChange={handleOpenChange} title={t("docs.search.button")} description={t("docs.search.placeholder")}>
        <Command shouldFilter={false}>
          <CommandInput value={query} onValueChange={setQuery} placeholder={t("docs.search.placeholder")} />
          <DocsSearchResults items={filteredItems} onSelect={handleSelect} />
        </Command>
      </CommandDialog>
    </>
  );
}
