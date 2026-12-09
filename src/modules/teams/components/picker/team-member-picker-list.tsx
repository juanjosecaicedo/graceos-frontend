"use client";

import type { RefObject } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { useTranslation } from "@/context/i18n-context";
import type { MemberResource } from "@/modules/members/types/members";
import type { PickedMember } from "@/modules/teams/hooks/useTeamMemberPicker";
import { TeamMemberPickerOption } from "./team-member-picker-option";

interface Props {
  members: MemberResource[];
  inTeam: Set<number>;
  selectedIds: Set<number>;
  onToggle: (member: PickedMember) => void;
  isLoading: boolean;
  isFetchingNextPage: boolean;
  hasNextPage: boolean;
  isSearching: boolean;
  search: string;
  loadMoreRef: RefObject<HTMLDivElement | null>;
}

export function TeamMemberPickerList({ loadMoreRef, ...p }: Props) {
  const { t } = useTranslation();

  if (p.isLoading) {
    return (
      <div className="flex flex-col gap-2 p-3">
        {[0, 1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-11 w-full" />)}
      </div>
    );
  }

  if (!p.members.length) {
    return (
      <p className="px-3 py-10 text-center text-sm text-muted-foreground">
        {p.isSearching ? t("teams.picker.no_results", { search: p.search }) : t("teams.picker.no_members")}
      </p>
    );
  }

  return (
    <div className="p-1.5">
      {p.members.map((m) => {
        const id = Number(m.id);
        return (
          <TeamMemberPickerOption
            key={m.id}
            member={m}
            checked={p.selectedIds.has(id)}
            inTeam={p.inTeam.has(id)}
            onToggle={() => p.onToggle({ id, name: m.attributes.full_name, color: m.attributes.color })}
          />
        );
      })}
      <div ref={loadMoreRef} className="flex h-9 items-center justify-center gap-2 text-xs text-muted-foreground">
        {p.isFetchingNextPage && <><Spinner />{t("teams.picker.loading_more")}</>}
        {!p.hasNextPage && p.members.length > 8 && t("teams.picker.end")}
      </div>
    </div>
  );
}
