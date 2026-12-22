"use client";

import { Check } from "lucide-react";
import UserAvatar from "@/components/user-avatar";
import { useTranslation } from "@/context/i18n-context";
import { cn } from "cn";
import type { MemberResource } from "@/modules/members/types/members";

interface Props {
  member: MemberResource;
  checked: boolean;
  inTeam: boolean;
  onToggle: () => void;
}

export function TeamMemberPickerOption({ member, checked, inTeam, onToggle }: Props) {
  const { t } = useTranslation();
  const { full_name, color, email, document_number, avatar_url } = member.attributes;
  const sub = [email, document_number].filter(Boolean).join(" · ");

  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked || inTeam}
      disabled={inTeam}
      onClick={onToggle}
      className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm hover:bg-muted disabled:cursor-default disabled:hover:bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span className={cn(
        "flex size-4.5 shrink-0 items-center justify-center rounded-[5px] border border-input",
        checked && "border-primary bg-primary text-primary-foreground",
        inTeam && "border-muted bg-muted text-muted-foreground",
      )}>
        {(checked || inTeam) && <Check className="size-3" strokeWidth={3} />}
      </span>
      <UserAvatar name={full_name} color={color} avatar={avatar_url ?? undefined} className={cn("size-8", inTeam && "opacity-60")} initialsClassName="text-[11px]" />
      <span className="min-w-0 flex-1">
        <span className={cn("block truncate font-medium", inTeam && "text-muted-foreground")}>{full_name}</span>
        {sub && <span className="block truncate text-xs text-muted-foreground">{sub}</span>}
      </span>
      {inTeam && (
        <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
          {t("teams.picker.in_team")}
        </span>
      )}
    </button>
  );
}
