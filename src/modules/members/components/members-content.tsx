"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/data-table";
import { Plus } from "lucide-react";
import { PermissionGuard, usePermissions } from "@/components/auth/permission-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { useMembers } from "@/modules/members/hooks/useMembersQueries";
import { useMembersMutations } from "@/modules/members/hooks/useMembersMutations";
import { getColumns } from "./member-columns";
import { MemberStatsCards } from "./stats/member-stats-cards";
import { NewBelieverDialog } from "./new-believer-dialog";
import { buildMemberSortOptions, buildMemberTableFilters } from "./members-content-filters";
import { Filters, MemberResource } from "@/modules/members/types/members";
import { useTranslation } from "@/context/i18n-context";

export const MembersContent = () => {
  const router = useRouter();
  const { hasPermission } = usePermissions();
  const { t } = useTranslation();

  const [filters, setFilters] = useState<Filters>({
    page: 1,
    perPage: 15,
    status: "all",
    spiritual_level: "all",
    church_id: undefined,
    search: undefined,
    sortBy: undefined,
    sortOrder: undefined,
    is_visitor: false,
  });

  const { data, isLoading, refetch } = useMembers(filters);
  const { destroy } = useMembersMutations();

  const canEdit = hasPermission(PERMISSIONS.MEMBERS.EDIT);
  const canDelete = hasPermission(PERMISSIONS.MEMBERS.DELETE);

  return (
    <div className="space-y-6 min-w-0">
      <MemberStatsCards churchId={filters.church_id} />
      <DataTable
        columns={getColumns(t)}
        data={data?.data ?? []}
        searchKey="id"
        searchPlaceholder={t("members.filters.search")}
        filters={buildMemberTableFilters(filters, setFilters, t)}
        loading={isLoading}
        pagination={{
          page: filters.page ?? 1,
          pageSize: filters.perPage ?? 15,
          total: data?.meta?.total ?? 0,
          onPageChange: (page) => setFilters((prev) => ({ ...prev, page })),
          onPageSizeChange: (perPage) => setFilters((prev) => ({ ...prev, perPage, page: 1 })),
        }}
        onEdit={canEdit ? (m: MemberResource) => router.push(`/members/${m.id}/edit`) : undefined}
        onDelete={canDelete ? async (id) => { await destroy.mutateAsync(id); } : undefined}
        onRowClick={(m: MemberResource) => router.push(`/members/${m.id}`)}
        showConfirmOnDelete
        enableColumnVisibility
        enableColumnOrdering
        enableColumnSizing
        storageKey="members_column_order"
        onRefresh={refetch}
        onChangeChurch={(churchId) => setFilters((prev) => ({ ...prev, church_id: churchId ? Number(churchId) : undefined, page: 1 }))}
        onSearchChange={(search) => setFilters((prev) => ({ ...prev, search: search || undefined, page: 1 }))}
        sortOptions={buildMemberSortOptions(t)}
        sortKey={filters.sortBy}
        sortDirection={filters.sortOrder}
        onSortChange={(key, dir) => setFilters((prev) => ({ ...prev, sortBy: key || undefined, sortOrder: key ? dir : undefined, page: 1 }))}
        toolbar={
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => router.push("/members/visitors")}>{t("members.actions.visitors")}</Button>
            <NewBelieverDialog key={filters.church_id ?? "none"} defaultChurchId={filters.church_id} />
            <PermissionGuard permissions={[PERMISSIONS.MEMBERS.CREATE]}>
              <Button onClick={() => router.push("/members/create")}><Plus className="mr-2 h-4 w-4" />{t("members.actions.new_member")}</Button>
            </PermissionGuard>
          </div>
        }
        enableSelection={false}
        enableSorting
        emptyMessage={t("members.messages.empty_message")}
        timestamps
      />
    </div>
  );
};
