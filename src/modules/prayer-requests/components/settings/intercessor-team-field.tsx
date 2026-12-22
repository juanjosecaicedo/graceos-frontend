"use client";

import { useState } from "react";
import { Check, ChevronsUpDown, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useTranslation } from "@/context/i18n-context";
import { useLoadMoreRef } from "@/modules/teams/hooks/useLoadMoreRef";
import { useIntercessorTeamOptions } from "../../hooks/useIntercessorTeamOptions";

interface Props {
  id: string;
  churchId?: number;
  value: number | null;
  initialLabel?: string | null;
  onChange: (id: number | null, name?: string) => void;
}

/** Searchable team picker with infinite scroll. */
export function IntercessorTeamField({ id, churchId, value, initialLabel, onChange }: Props) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [label, setLabel] = useState(initialLabel ?? null);
  const query = useIntercessorTeamOptions(churchId, search, open);
  const loadMoreRef = useLoadMoreRef({
    hasNextPage: Boolean(query.hasNextPage),
    isFetchingNextPage: query.isFetchingNextPage,
    fetchNextPage: query.fetchNextPage,
  });
  const teams = query.data?.pages.flatMap((page) => page.data) ?? [];

  const pick = (teamId: number | null, name?: string) => {
    setLabel(name ?? null);
    onChange(teamId, name);
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button id={id} variant="outline" role="combobox" aria-expanded={open} className="w-full justify-between font-normal">
          {value ? label ?? initialLabel : t("prayer_requests.settings.team_placeholder")}
          <ChevronsUpDown className="ml-2 h-4 w-4 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
        <Command shouldFilter={false}>
          <CommandInput value={search} onValueChange={setSearch} placeholder={t("prayer_requests.settings.team_search")} />
          <CommandList>
            <CommandEmpty>{query.isLoading ? <Loader2 className="mx-auto h-4 w-4 animate-spin" /> : t("prayer_requests.settings.team_empty")}</CommandEmpty>
            <CommandGroup>
              {value && (
                <CommandItem value="__none" onSelect={() => pick(null)}>{t("prayer_requests.settings.team_none")}</CommandItem>
              )}
              {teams.map((team) => (
                <CommandItem key={team.id} value={team.id} onSelect={() => pick(Number(team.id), team.attributes.name)}>
                  <Check className={Number(team.id) === value ? "mr-2 h-4 w-4" : "mr-2 h-4 w-4 opacity-0"} />
                  {team.attributes.name}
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
