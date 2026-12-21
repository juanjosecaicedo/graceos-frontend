"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/data-table";
import { Plus } from "lucide-react";
import { PermissionGuard, usePermissions } from "@/components/auth/permission-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { useTableUrlState } from "@/hooks/use-table-url-state";
import { useMembers } from "@/modules/members/hooks/useMembersQueries";
import { useMembersMutations } from "@/modules/members/hooks/useMembersMutations";
import { getColumns } from "./member-columns";
import { MemberStatsCards } from "./stats/member-stats-cards";
import { NewBelieverDialog } from "./new-believer-dialog";
import { buildMemberSortOptions, buildMemberTableFilters, MEMBERS_TABLE_SCHEMA } from "./members-content-filters";
import { Filters, MemberResource } from "@/modules/members/types/members";
import { useTranslation } from "@/context/i18n-context";

export const MembersContent = () => {
  const router = useRouter();
  const { hasPermission } = usePermissions();
  const { t } = useTranslation();

  const urlState = useTableUrlState({
    schema: MEMBERS_TABLE_SCHEMA,
    defaultPage: 1,
    defaultPageSize: 15,
    allowedPageSizes: [5, 10, 15, 25, 50],
  });

  const filters: Filters = useMemo(
    () => ({
      page: urlState.page, perPage: urlState.perPage,
      status: urlState.filters.status, spiritual_level: urlState.filters.spiritual_level,
      avatar_type: urlState.filters.avatar_type,
      church_id: urlState.filters.church_id, search: urlState.search || undefined,
      sortBy: urlState.sortKey || undefined,
      sortOrder: urlState.sortKey ? urlState.sortDirection : undefined,
      is_visitor: false,
    }),
    [urlState.page, urlState.perPage, urlState.filters, urlState.search, urlState.sortKey, urlState.sortDirection],
  );

  const { data, isLoading, refetch } = useMembers(filters);
  const { destroy } = useMembersMutations();
  const canEdit = hasPermission(PERMISSIONS.MEMBERS.EDIT);
  const canDelete = hasPermission(PERMISSIONS.MEMBERS.DELETE);

  return (
    <div className="space-y-6 min-w-0">
      <MemberStatsCards churchId={filters.church_id} />
      <DataTable
        columns={getColumns(t)} data={data?.data ?? []} searchKey="id"
        searchPlaceholder={t("members.filters.search")}
        searchValue={urlState.search} onSearchChange={urlState.setSearch}
        filters={buildMemberTableFilters({
          status: urlState.filters.status,
          spiritualLevel: urlState.filters.spiritual_level,
          onStatusChange: (v) => urlState.setFilter("status", v),
          onSpiritualLevelChange: (v) => urlState.setFilter("spiritual_level", v),
          avatarType: urlState.filters.avatar_type,
          onAvatarTypeChange: (v) => urlState.setFilter("avatar_type", v),
          t,
        })}
        onResetFilters={urlState.resetFilters} loading={isLoading}
        pagination={{
          page: urlState.page, pageSize: urlState.perPage, total: data?.meta?.total ?? 0,
          onPageChange: urlState.setPage, onPageSizeChange: urlState.setPageSize,
        }}
        onEdit={canEdit ? (m: MemberResource) => router.push(`/members/${m.id}/edit`) : undefined}
        onDelete={canDelete ? async (id) => { await destroy.mutateAsync(id); } : undefined}
        onRowClick={(m: MemberResource) => router.push(`/members/${m.id}`)}
        showConfirmOnDelete enableColumnVisibility enableColumnOrdering enableColumnSizing
        storageKey="members_column_order" onRefresh={refetch}
        churchValue={urlState.filters.church_id ?? null}
        onChangeChurch={(churchId) => urlState.setFilter("church_id", churchId)}
        sortOptions={buildMemberSortOptions(t)}
        sortKey={urlState.sortKey || undefined}
        sortDirection={urlState.sortKey ? urlState.sortDirection : undefined}
        onSortChange={urlState.setSort}
        toolbar={
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => router.push("/members/visitors")}>{t("members.actions.visitors")}</Button>
            <NewBelieverDialog key={filters.church_id ?? "none"} defaultChurchId={filters.church_id} />
            <PermissionGuard permissions={[PERMISSIONS.MEMBERS.CREATE]}>
              <Button onClick={() => router.push("/members/create")}><Plus className="mr-2 h-4 w-4" />{t("members.actions.new_member")}</Button>
            </PermissionGuard>
          </div>
        }
        enableSelection={false} enableSorting emptyMessage={t("members.messages.empty_message")} timestamps
      />
    </div>
  );
};
