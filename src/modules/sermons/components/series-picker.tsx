"use client";

import { useState } from "react";
import { Check, ChevronsUpDown, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useTranslation } from "@/context/i18n-context";
import { cn } from "@/lib/utils";
import { useLoadMoreRef } from "@/modules/teams/hooks/useLoadMoreRef";
import { useSeries, useSeriesOptions } from "../hooks/useSeries";

interface Props {
  /** Id de una serie o el valor de una opción fija. */
  value: string;
  /** Opciones que no son una serie, como "Sin serie". */
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
  churchId?: number;
  id?: string;
  "aria-label"?: string;
  className?: string;
}

/** Selector de serie con búsqueda y scroll infinito. */
export function SeriesPicker({ value, options, onChange, churchId, className, ...trigger }: Props) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const fixed = options.find((option) => option.value === value);
  const { data: selected } = useSeries(fixed ? undefined : value);
  const query = useSeriesOptions(search, open, churchId);
  const loadMoreRef = useLoadMoreRef({
    hasNextPage: query.hasNextPage,
    isFetchingNextPage: query.isFetchingNextPage,
    fetchNextPage: query.fetchNextPage,
  });
  const series = query.data?.pages.flatMap((page) => page.data) ?? [];
  const items = [...(search ? [] : options), ...series.map(({ id, attributes }) => ({ value: id, label: attributes.title }))];

  const pick = (next: string) => {
    onChange(next);
    setOpen(false);
    setSearch("");
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button type="button" variant="outline" role="combobox" aria-expanded={open} className={cn("justify-between font-normal", className)} {...trigger}>
          <span className="truncate">{fixed?.label ?? selected?.data.attributes.title ?? t("common.loading")}</span>
          <ChevronsUpDown aria-hidden="true" className="opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-(--radix-popover-trigger-width) min-w-64 p-0" align="start">
        <Command shouldFilter={false}>
          <CommandInput value={search} onValueChange={setSearch} placeholder={t("sermons.series.picker.search")} />
          <CommandList>
            <CommandEmpty>{query.isLoading ? <Loader2 className="mx-auto size-4 animate-spin" /> : t("sermons.series.picker.no_match")}</CommandEmpty>
            <CommandGroup>
              {items.map((item) => (
                <CommandItem key={item.value} value={item.value} onSelect={() => pick(item.value)}>
                  <Check aria-hidden="true" className={cn("size-4", item.value !== value && "opacity-0")} />{item.label}
                </CommandItem>
              ))}
            </CommandGroup>
            <div ref={loadMoreRef} className="h-1" />
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
