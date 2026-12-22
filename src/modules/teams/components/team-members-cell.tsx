"use client";

import { AvatarGroup, AvatarGroupCount } from "@/components/ui/avatar";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import UserAvatar from "@/components/user-avatar";
import { useTranslation } from "@/context/i18n-context";
import { memberName, pluralKey } from "@/modules/teams/utils/team-member";
import type { TeamResource } from "@/modules/teams/types";

export function TeamMembersCell({ team }: { team: TeamResource }) {
  const { t } = useTranslation();
  const preview = team.attributes.preview_members ?? [];
  const total = team.attributes.members_count ?? 0;
  const shown = preview.length + (team.attributes.leaders?.length ?? 0);
  const rest = total - shown;

  if (!total) return <span className="text-sm text-muted-foreground">{t("teams.table.no_members")}</span>;

  return (
    <div className="flex items-center gap-3">
      {preview.length > 0 && (
        <AvatarGroup>
          {preview.map((m) => (
            <Tooltip key={m.id}>
              <TooltipTrigger asChild>
                <UserAvatar name={memberName(m)} color={m.attributes.member.data.color} avatar={m.attributes.member.data.avatar_url ?? undefined} className="size-7" initialsClassName="text-[10px]" />
              </TooltipTrigger>
              <TooltipContent>{memberName(m)}</TooltipContent>
            </Tooltip>
          ))}
          {rest > 0 && <AvatarGroupCount className="size-7 text-[10px]">+{rest}</AvatarGroupCount>}
        </AvatarGroup>
      )}
      <span className="text-sm text-muted-foreground whitespace-nowrap">{t(pluralKey("teams.table.members_count", total), { count: total })}</span>
    </div>
  );
}
