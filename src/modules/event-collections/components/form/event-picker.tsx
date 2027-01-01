"use client";

import { useState, type Ref } from "react";
import { Check, ChevronsUpDown, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useTranslation } from "@/context/i18n-context";
import { cn } from "@/lib/utils";
import { useLoadMoreRef } from "@/modules/teams/hooks/useLoadMoreRef";
import { useEventOptions, useSelectedEvent } from "../../hooks/useEventOptions";
import { formatEventDates } from "../../utils/format";

interface Props {
  value: number | null;
  onChange: (id: number) => void;
  id: string;
  ref?: Ref<HTMLButtonElement>;
  "aria-invalid"?: boolean;
}

export function EventPicker({ value, onChange, ...trigger }: Props) {
  const { t, locale } = useTranslation();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const { data: selected } = useSelectedEvent(value);
  const query = useEventOptions(search, open);
  const loadMoreRef = useLoadMoreRef({
    hasNextPage: query.hasNextPage,
    isFetchingNextPage: query.isFetchingNextPage,
    fetchNextPage: query.fetchNextPage,
  });
  const events = query.data?.pages.flatMap((page) => page.data) ?? [];
  const label = value === null ? t("eventCollections.form.event_placeholder") : selected?.attributes.title ?? t("common.loading");

  const pick = (id: string) => {
    onChange(Number(id));
    setOpen(false);
    setSearch("");
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button type="button" variant="outline" role="combobox" aria-expanded={open} className="h-11 w-full justify-between bg-card font-normal" {...trigger}>
          <span className={cn("truncate", value === null && "text-muted-foreground")}>{label}</span>
          <ChevronsUpDown aria-hidden="true" className="opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-(--radix-popover-trigger-width) min-w-64 p-0" align="start">
        <Command shouldFilter={false}>
          <CommandInput value={search} onValueChange={setSearch} placeholder={t("eventCollections.form.event_search")} />
          <CommandList>
            <CommandEmpty>{query.isLoading ? <Loader2 className="mx-auto size-4 animate-spin" /> : t("eventCollections.form.event_no_match")}</CommandEmpty>
            <CommandGroup>
              {events.map(({ id, attributes }) => (
                <CommandItem key={id} value={String(id)} onSelect={() => pick(String(id))}>
                  <Check aria-hidden="true" className={cn("size-4", Number(id) !== value && "opacity-0")} />
                  <span className="min-w-0 flex-1 truncate">{attributes.title}</span>
                  <span className="text-muted-foreground">{formatEventDates({ start_date: attributes.start_date, end_date: null }, locale)}</span>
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
