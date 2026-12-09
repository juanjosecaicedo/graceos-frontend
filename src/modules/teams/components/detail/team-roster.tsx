"use client";

import { UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { useTranslation } from "@/context/i18n-context";
import { useTeamRosterState } from "@/modules/teams/hooks/useTeamRosterState";
import { useTeamRosterMutations } from "@/modules/teams/hooks/useTeamRosterMutations";
import { pluralKey } from "@/modules/teams/utils/team-member";
import { TeamRosterItem } from "./team-roster-item";
import { TeamRosterToolbar } from "./team-roster-toolbar";
import { TeamRosterEmpty } from "./team-roster-empty";

interface Props {
  teamId: string;
  canEdit: boolean;
  onAdd: () => void;
}

export function TeamRoster({ teamId, canEdit, onAdd }: Props) {
  const { t } = useTranslation();
  const { loadMoreRef, ...s } = useTeamRosterState(teamId);
  const { setLeader, remove } = useTeamRosterMutations(teamId);

  return (
    <section className="min-w-0 flex-[999_1_560px] rounded-xl border bg-card">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4">
        <h2 className="text-base font-semibold">{t("teams.roster.title")}</h2>
        {canEdit && (
          <Button onClick={onAdd}><UserPlus data-icon="inline-start" />{t("teams.roster.add")}</Button>
        )}
      </div>
      <TeamRosterToolbar
        search={s.search}
        onSearch={s.setSearch}
        onlyLeaders={s.onlyLeaders}
        onOnlyLeaders={s.setOnlyLeaders}
      />
      {s.isLoading ? (
        <div className="flex flex-col gap-3 px-5 pb-5">
          {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-12 w-full" />)}
        </div>
      ) : s.items.length === 0 ? (
        <TeamRosterEmpty filtering={s.isFiltering} canEdit={canEdit} onAdd={onAdd} />
      ) : (
        <ul className="border-t">
          {s.items.map((item) => (
            <TeamRosterItem
              key={item.id}
              item={item}
              canEdit={canEdit}
              onToggleLeader={(member, value) => setLeader.mutate({ item: member, value })}
              onRemove={(member) => remove.mutate(member)}
            />
          ))}
        </ul>
      )}
      <div ref={loadMoreRef} className="flex items-center justify-center gap-2 border-t px-5 py-3 text-xs text-muted-foreground">
        {s.isFetchingNextPage && <Spinner />}
        {s.items.length > 0 && t(pluralKey("teams.roster.showing", s.total), { shown: s.items.length, count: s.total })}
      </div>
    </section>
  );
}
