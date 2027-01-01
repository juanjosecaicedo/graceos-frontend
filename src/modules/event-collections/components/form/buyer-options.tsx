"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { useTranslation } from "@/context/i18n-context";
import { useInfiniteMembers } from "@/modules/members/hooks/useMembersQueries";
import { useDebouncedValue } from "@/modules/teams/hooks/useDebouncedValue";
import { useLoadMoreRef } from "@/modules/teams/hooks/useLoadMoreRef";
import { NO_BUYER, type BuyerValue } from "../../validations";

/** Busca entre los miembros; lo escrito también sirve tal cual, aunque no haya permiso para verlos. */
export function BuyerOptions({ value, onPick }: { value: BuyerValue; onPick: (buyer: BuyerValue) => void }) {
  const { t } = useTranslation();
  const [text, setText] = useState("");
  const name = text.trim().slice(0, 100);
  const query = useInfiniteMembers({ search: useDebouncedValue(name, 300) || undefined, perPage: 15, status: "active" }, { retry: false });
  const loadMoreRef = useLoadMoreRef({
    hasNextPage: query.hasNextPage,
    isFetchingNextPage: query.isFetchingNextPage,
    fetchNextPage: query.fetchNextPage,
  });
  const members = query.data?.pages.flatMap((page) => page.data) ?? [];

  return (
    <Command shouldFilter={false}>
      <CommandInput value={text} onValueChange={setText} placeholder={t("eventCollections.buyer.search")} />
      <CommandList>
        {!name && !value.label && (
          <CommandEmpty>{query.isLoading ? <Loader2 className="mx-auto size-4 animate-spin" /> : t("eventCollections.buyer.hint")}</CommandEmpty>
        )}
        <CommandGroup>
          {name && (
            <CommandItem value="typed-name" onSelect={() => onPick({ member_id: null, person_name: name, label: name })}>
              {t("eventCollections.buyer.use_name", { name })}
            </CommandItem>
          )}
          {!name && value.label && (
            <CommandItem value="no-buyer" onSelect={() => onPick(NO_BUYER)}>{t("eventCollections.buyer.clear")}</CommandItem>
          )}
          {members.map(({ id, attributes: { full_name } }) => (
            <CommandItem key={id} value={id} onSelect={() => onPick({ member_id: Number(id), person_name: null, label: full_name })}>
              {full_name}
            </CommandItem>
          ))}
        </CommandGroup>
        <div ref={loadMoreRef} className="h-1" />
      </CommandList>
    </Command>
  );
}
