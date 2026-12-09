"use client";

import Link from "next/link";
import { UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePermissions } from "@/components/auth/permission-guard";
import { DataTable } from "@/components/data-table";
import { PERMISSIONS } from "@/lib/permissions";
import { useTeamsListState } from "@/modules/teams/hooks/useTeamsListState";
import { TeamStatsCards } from "./team-stats-cards";
import { TeamLeaderFilter } from "./team-leader-filter";

export default function TeamsContent() {
  const s = useTeamsListState();
  const { urlState, t } = s;
  const permissions = usePermissions();
  const canEdit = permissions.hasPermission(PERMISSIONS.TEAMS.EDIT);
  const canDelete = permissions.hasPermission(PERMISSIONS.TEAMS.DELETE);

  return (
    <div className="flex flex-col gap-6">
      <TeamStatsCards churchId={urlState.filters.church_id} onShowWithoutLeader={() => s.setWithoutLeader(true)} />

      <DataTable
        columns={s.columns}
        data={s.teams}
        filters={[]}
        loading={s.isLoading}
        searchKey="name"
        searchPlaceholder={t("teams.table.search")}
        searchValue={urlState.search}
        onSearchChange={urlState.setSearch}
        onResetFilters={urlState.resetFilters}
        onRowClick={s.openTeam}
        onEdit={canEdit ? s.editTeam : undefined}
        onDelete={canDelete ? s.deleteTeam : undefined}
        actions={canEdit ? (team) => (
          <Button asChild variant="outline" size="sm" onClick={(e) => e.stopPropagation()}>
            <Link href={`/teams/${team.id}?add=1`}>
              <UserPlus data-icon="inline-start" />
              {t("teams.table.add_members")}
            </Link>
          </Button>
        ) : undefined}
        pagination={{
          page: urlState.page,
          pageSize: urlState.perPage,
          total: s.totalItems,
          onPageChange: urlState.setPage,
          onPageSizeChange: urlState.setPageSize,
        }}
        churchValue={urlState.filters.church_id ?? null}
        onChangeChurch={(churchId) => urlState.setFilter("church_id", churchId)}
        toolbar={
          <TeamLeaderFilter
            value={s.withoutLeader}
            onChange={s.setWithoutLeader}
            allLabel={t("teams.table.filter_all")}
            onlyLabel={t("teams.table.filter_without_leader")}
            ariaLabel={t("teams.table.filter_label")}
          />
        }
        emptyMessage={s.withoutLeader ? t("teams.table.empty_without_leader") : t("teams.table.empty")}
        showConfirmOnDelete
        enableSelection={false}
        enableColumnOrdering
        storageKey="teams_table_v2"
        enableColumnSizing
        timestamps
      />
    </div>
  );
}
