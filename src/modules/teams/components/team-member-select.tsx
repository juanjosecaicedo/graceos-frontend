"use client";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { PopcornIcon } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { AvailableMember } from "@/modules/members/types/members";

interface Props {
  availableMembers: AvailableMember[];
  onSelectMember: (value: string) => void;
  hasMembers: boolean;
  t: (key: string) => string;
}

export function TeamMemberSelect({ availableMembers, onSelectMember, hasMembers, t }: Props) {
  return (
    <>
      <Select onValueChange={onSelectMember}>
        <SelectTrigger>
          <SelectValue placeholder={t("teams.members_form.select_placeholder")} />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {availableMembers.map((member) => (
              <SelectItem key={member.id} value={member.id}>
                {member.first_name} {member.last_name}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>

      {!availableMembers.length && !hasMembers ? (
        <Alert variant="default" className="border-border">
          <PopcornIcon className="size-4" />
          <AlertTitle>{t("teams.members_form.no_members")}</AlertTitle>
          <AlertDescription>{t("teams.members_form.no_members_desc")}</AlertDescription>
        </Alert>
      ) : (
        <p className="text-xs text-muted-foreground">{t("teams.members_form.leaders_info")}</p>
      )}
    </>
  );
}

