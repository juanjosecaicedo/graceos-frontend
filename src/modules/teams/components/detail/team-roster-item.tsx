"use client";

import { Star, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import UserAvatar from "@/components/user-avatar";
import { useTranslation } from "@/context/i18n-context";
import { cn } from "cn";
import { memberName } from "@/modules/teams/utils/team-member";
import type { TeamMemberResource } from "@/modules/teams/types";

interface Props {
  item: TeamMemberResource;
  canEdit: boolean;
  onToggleLeader: (item: TeamMemberResource, value: boolean) => void;
  onRemove: (item: TeamMemberResource) => void;
}

export function TeamRosterItem({ item, canEdit, onToggleLeader, onRemove }: Props) {
  const { t } = useTranslation();
  const name = memberName(item);
  const { email, phone, color, avatar_url } = item.attributes.member.data;
  const leader = item.attributes.is_leader;
  const contact = [email, phone].filter(Boolean).join(" · ") || t("teams.roster.no_contact");

  return (
    <li className="flex items-center gap-3 px-5 py-2.5 border-t first:border-t-0 hover:bg-muted/40">
      <UserAvatar name={name} color={color} avatar={avatar_url ?? undefined} className={cn("size-9", leader && "ring-2 ring-amber-300")} />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium truncate">{name}</p>
        <p className="text-xs text-muted-foreground truncate">{contact}</p>
      </div>
      {canEdit ? (
        <Button
          variant="outline"
          size="sm"
          aria-pressed={leader}
          onClick={() => onToggleLeader(item, !leader)}
          className={cn(leader && "border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-300")}
        >
          <Star data-icon="inline-start" className={cn(leader && "fill-current")} />
          <span className="sr-only sm:not-sr-only">{leader ? t("teams.roster.leader") : t("teams.roster.make_leader")}</span>
        </Button>
      ) : leader && (
        <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-800 dark:text-amber-300">
          <Star className="size-3.5 fill-current" />{t("teams.roster.leader")}
        </span>
      )}
      {canEdit && (
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={t("teams.roster.remove", { name })}
          title={t("teams.roster.remove", { name })}
          onClick={() => onRemove(item)}
        >
          <X />
        </Button>
      )}
    </li>
  );
}
