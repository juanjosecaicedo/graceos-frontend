"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { FileText, Search } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import { Button } from "@/components/ui/button";
import {
  Command, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList,
} from "@/components/ui/command";
import { filterDocSearchItems } from "@/modules/docs/lib/search-docs";
import type { DocSearchItem } from "@/modules/docs/types";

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
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const filteredItems = useMemo(
    () => filterDocSearchItems(items, query),
    [items, query]
  );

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
        className="w-full max-w-xs justify-between gap-2 text-muted-foreground font-normal"
      >
        <span className="flex items-center gap-2 truncate">
          <Search className="size-4 shrink-0" />
          <span className="truncate">{t("docs.search.button")}</span>
        </span>
        <kbd className="pointer-events-none hidden h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground sm:inline-flex">
          ⌘K
        </kbd>
      </Button>

      <CommandDialog
        open={open}
        onOpenChange={handleOpenChange}
        title={t("docs.search.button")}
        description={t("docs.search.placeholder")}
      >
        <Command shouldFilter={false}>
          <CommandInput value={query} onValueChange={setQuery} placeholder={t("docs.search.placeholder")} />
          <CommandList>
            <CommandEmpty>{t("docs.search.empty")}</CommandEmpty>
            {filteredItems.length > 0 && (
              <CommandGroup heading={t("docs.search.group_modules")}>
                {filteredItems.map((item) => (
                  <CommandItem key={item.slug} value={item.slug} onSelect={() => handleSelect(item.slug)} className="flex items-start gap-2.5 py-2.5">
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
        </Command>
      </CommandDialog>
    </>
  );
}
