"use client";

import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import UserAvatar from "@/components/user-avatar";
import { Trash2, Star } from "lucide-react";
import type { TeamMember } from "@/modules/teams/types";

interface Props {
  member: TeamMember;
  onToggleLeader: (memberId: string, value: boolean) => void;
  onRemoveMember: (member: TeamMember) => void;
  t: (key: string) => string;
}

export function TeamMemberItem({ member, onToggleLeader, onRemoveMember, t }: Props) {
  const fullName = `${member.first_name} ${member.last_name}`;

  return (
    <div className="flex items-center gap-2">
      <Label className="hover:bg-accent/40 flex-1 flex items-center gap-3 rounded-xl border border-border p-3 cursor-pointer has-aria-checked:border-primary has-aria-checked:bg-primary/5 transition-all">
        <Checkbox
          checked={member.is_leader}
          onCheckedChange={(value) => onToggleLeader(member.id, value === true)}
        />
        <UserAvatar name={fullName} color={member.color} className="size-9 font-semibold text-xs shrink-0" />
        <div className="flex flex-col gap-0.5 min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="text-xs font-semibold leading-none truncate text-foreground">{fullName}</p>
            {member.is_leader && (
              <Badge
                variant="outline"
                className="text-[10px] font-mono py-0 px-1.5 bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30 flex items-center gap-1 shrink-0"
              >
                <Star className="size-3 fill-amber-500 text-amber-500" />
                {t("teams.members_form.leader")}
              </Badge>
            )}
          </div>
          {member.email && <p className="text-xs text-muted-foreground truncate">{member.email}</p>}
        </div>
      </Label>
      <Button
        variant="outline"
        size="icon-sm"
        className="size-9 shrink-0 text-muted-foreground hover:text-destructive hover:border-destructive/40"
        onClick={() => onRemoveMember(member)}
      >
        <Trash2 className="size-4 text-destructive" />
      </Button>
    </div>
  );
}

