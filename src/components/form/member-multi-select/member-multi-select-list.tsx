"use client";

import type { RefObject } from "react";
import { CheckIcon, Loader2 } from "lucide-react";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import UserAvatar from "@/components/user-avatar";
import { useTranslation } from "@/context/i18n-context";
import type { MemberResource } from "@/modules/members/types/members";
import type { MemberMultiSelectItem } from "./types";

interface MemberMultiSelectListProps {
  searchPlaceholder: string;
  emptyMessage: string;
  searchValue: string;
  onSearchChange: (value: string) => void;
  isLoading: boolean;
  isFetchingNextPage: boolean;
  members: MemberResource[];
  selectedValues: number[];
  onToggle: (item: MemberMultiSelectItem) => void;
  bottomRef: RefObject<HTMLDivElement | null>;
}

export function MemberMultiSelectList({
  searchPlaceholder,
  emptyMessage,
  searchValue,
  onSearchChange,
  isLoading,
  isFetchingNextPage,
  members,
  selectedValues,
  onToggle,
  bottomRef,
}: MemberMultiSelectListProps) {
  const { t } = useTranslation();
  return (
    <Command shouldFilter={false}>
      <CommandInput
        placeholder={searchPlaceholder}
        className="h-9"
        value={searchValue}
        onValueChange={onSearchChange}
      />
      <CommandList onWheel={(e) => e.stopPropagation()}>
        {isLoading ? (
          <div className="flex items-center justify-center py-6">
            <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <>
            <CommandEmpty>{emptyMessage}</CommandEmpty>
            <CommandGroup>
              {members.map((member) => {
                const memberId = Number(member.id);
                const { full_name, color, document_number, avatar_url } = member.attributes;
                return (
                  <CommandItem
                    key={member.id}
                    value={String(member.id)}
                    onSelect={() => onToggle({ id: memberId, full_name, color, document_number, avatar_url })}
                  >
                    <UserAvatar name={full_name} color={color} avatar={avatar_url ?? undefined} className="size-6 shrink-0" initialsClassName="text-[10px]" />
                    <div className="flex flex-col min-w-0">
                      <span className="truncate">{full_name}</span>
                      {document_number && (
                        <span className="text-xs text-muted-foreground">
                          {t("forms.member_multi_select.document_prefix", { document: document_number })}
                        </span>
                      )}
                    </div>
                    {selectedValues.includes(memberId) && <CheckIcon size={16} className="ml-auto shrink-0" />}
                  </CommandItem>
                );
              })}
              <div ref={bottomRef} className="py-1">
                {isFetchingNextPage && (
                  <div className="flex justify-center py-2">
                    <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                  </div>
                )}
              </div>
            </CommandGroup>
          </>
        )}
      </CommandList>
    </Command>
  );
}