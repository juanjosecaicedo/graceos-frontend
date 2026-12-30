"use client";

import UserAvatar from "@/components/user-avatar";
import { useTranslation } from "@/context/i18n-context";
import type { SpiritualTrackingResource } from "../types";
import { LevelText } from "./level-text";

interface MemberCellProps {
  member: SpiritualTrackingResource;
  isSelected: boolean;
  onSelect: (member: SpiritualTrackingResource) => void;
  /** On phones the level goes here, because the other columns are hidden. */
  showLevel?: boolean;
}

export function MemberCell({ member, isSelected, onSelect, showLevel }: MemberCellProps) {
  const { t } = useTranslation();
  const { full_name, avatar_url, color, membership_date, baptized } = member.attributes;
  const details = [
    membership_date && t("spiritual_tracking_page.member.since", { year: membership_date.slice(0, 4) }),
    !baptized && t("spiritual_tracking_page.member.not_baptized"),
  ].filter(Boolean);

  return (
    <button
      type="button"
      aria-pressed={isSelected}
      onClick={(event) => {
        event.stopPropagation();
        onSelect(member);
      }}
      className="flex min-h-11 w-full items-center gap-3 rounded-md text-left outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
    >
      <UserAvatar name={full_name} color={color} avatar={avatar_url} className="size-9 shrink-0" />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate font-medium">{full_name}</span>
        <span className="truncate text-xs text-muted-foreground">{details.join(", ")}</span>
      </span>
      {showLevel && <LevelText level={member.attributes.spiritual_level} className="shrink-0 text-xs" />}
    </button>
  );
}
