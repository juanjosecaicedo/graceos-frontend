"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import UserAvatar from "@/components/user-avatar";
import { useTranslation } from "@/context/i18n-context";
import { memberName } from "@/modules/teams/utils/team-member";
import type { TeamResource } from "@/modules/teams/types";

export function TeamLeadersCell({ team }: { team: TeamResource }) {
  const { t } = useTranslation();
  const leaders = team.attributes.leaders ?? [];

  if (!leaders.length) {
    return (
      <Badge asChild variant="outline" className="border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-300">
        <Link href={`/teams/${team.id}`} onClick={(e) => e.stopPropagation()}>
          {t("teams.table.no_leader")}
        </Link>
      </Badge>
    );
  }

  const [first] = leaders;
  const name = memberName(first);
  return (
    <div className="flex items-center gap-2 min-w-0">
      <UserAvatar name={name} color={first.attributes.member.data.color} avatar={first.attributes.member.data.avatar_url ?? undefined} className="size-7 ring-2 ring-amber-300" initialsClassName="text-[10px]" />
      <span className="truncate">{name}</span>
      {leaders.length > 1 && (
        <span className="text-xs text-muted-foreground">{t("teams.table.more", { count: leaders.length - 1 })}</span>
      )}
    </div>
  );
}
