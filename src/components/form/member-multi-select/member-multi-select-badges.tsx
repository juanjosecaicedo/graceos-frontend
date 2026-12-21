"use client";

import { XIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import UserAvatar from "@/components/user-avatar";
import { useTranslation } from "@/context/i18n-context";
import type { MemberMultiSelectItem } from "./types";

interface MemberMultiSelectBadgesProps {
  selectedValues: number[];
  maxShownItems: number;
  expanded: boolean;
  onToggleExpanded: () => void;
  memberMap: Map<number, MemberMultiSelectItem>;
  placeholder: string;
  disabled?: boolean;
  onRemove: (id: number) => void;
}

export function MemberMultiSelectBadges({
  selectedValues,
  maxShownItems,
  expanded,
  onToggleExpanded,
  memberMap,
  placeholder,
  disabled,
  onRemove,
}: MemberMultiSelectBadgesProps) {
  const { t } = useTranslation();

  if (selectedValues.length === 0) {
    return <span className="text-muted-foreground">{placeholder}</span>;
  }

  const visibleItems = expanded
    ? selectedValues
    : selectedValues.slice(0, maxShownItems);
  const hiddenCount = selectedValues.length - visibleItems.length;

  return (
    <>
      {visibleItems.map((val) => {
        const member = memberMap.get(val);
        return (
          <Badge key={val} variant="outline" className="flex items-center gap-1.5 py-0.5 px-1">
            {member && (
              <UserAvatar name={member.full_name} color={member.color} avatar={member.avatar_url ?? undefined} className="size-4" initialsClassName="text-[8px]" />
            )}
            <span className="max-w-[140px] truncate">{member?.full_name || t("common.loading")}</span>
            {!disabled && (
              <Button
                variant="ghost"
                size="icon"
                className="size-4"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onRemove(val);
                }}
                asChild
              >
                <span><XIcon className="size-3" /></span>
              </Button>
            )}
          </Badge>
        );
      })}
      {hiddenCount > 0 || expanded ? (
        <Badge
          variant="outline"
          className="cursor-pointer"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onToggleExpanded();
          }}
        >
          {expanded
            ? t("forms.member_multi_select.show_less")
            : t("forms.member_multi_select.more_items", { count: hiddenCount })}
        </Badge>
      ) : null}
    </>
  );
}