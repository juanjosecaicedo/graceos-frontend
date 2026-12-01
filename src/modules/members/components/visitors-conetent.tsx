"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/data-table";
import { Plus, UserCheck } from "lucide-react";
import { PermissionGuard, usePermissions } from "@/components/auth/permission-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { useTableUrlState } from "@/hooks/use-table-url-state";
import { useMembers } from "@/modules/members/hooks/useMembersQueries";
import { useMembersMutations } from "@/modules/members/hooks/useMembersMutations";
import { getVisitorColumns } from "./vistor-columns";
import { useTranslation } from "@/context/i18n-context";
import type { Filters, MemberResource } from "@/modules/members/types/members";

const VISITORS_TABLE_SCHEMA = {
  church_id: { type: "number" },
} as const;

export default function VisitorsContent() {
  const router = useRouter();
  const { hasPermission } = usePermissions();
  const { t } = useTranslation();

  const urlState = useTableUrlState({
    schema: VISITORS_TABLE_SCHEMA,
    defaultPage: 1,
    defaultPageSize: 15,
    allowedPageSizes: [5, 10, 15, 25, 50],
  });

  const filters: Filters = useMemo(
    () => ({
      page: urlState.page,
      perPage: urlState.perPage,
      is_visitor: true,
      search: urlState.search || undefined,
      church_id: urlState.filters.church_id,
    }),
    [urlState.page, urlState.perPage, urlState.search, urlState.filters.church_id],
  );

  const { data, isLoading, refetch } = useMembers(filters);
  const { destroy, convertToMember } = useMembersMutations();

  const canDelete = hasPermission(PERMISSIONS.MEMBERS.DELETE);
  const canEdit = hasPermission(PERMISSIONS.MEMBERS.EDIT);

  return (
    <DataTable
      columns={getVisitorColumns(t)}
      data={data?.data ?? []}
      searchKey="id"
      searchPlaceholder={t("members.filters.search")}
      searchValue={urlState.search}
      onSearchChange={urlState.setSearch}
      onResetFilters={urlState.resetFilters}
      loading={isLoading}
      pagination={{
        page: urlState.page,
        pageSize: urlState.perPage,
        total: data?.meta?.total ?? 0,
        onPageChange: urlState.setPage,
        onPageSizeChange: urlState.setPageSize,
      }}
      onDelete={canDelete ? async (id) => { await destroy.mutateAsync(id); } : undefined}
      actions={
        canEdit
          ? (visitor: MemberResource) => (
              <Button
                type="button" variant="ghost" size="icon"
                className="h-8 w-8 text-emerald-600 hover:text-emerald-700"
                title={t("members.visitors.actions.convert_to_member")}
                disabled={convertToMember.isPending}
                onClick={(e) => { e.stopPropagation(); convertToMember.mutate(visitor.id); }}
              >
                <UserCheck className="h-4 w-4" />
              </Button>
            )
          : undefined
      }
      showConfirmOnDelete enableColumnVisibility
      onRefresh={refetch}
      churchValue={urlState.filters.church_id ?? null}
      onChangeChurch={(churchId) => urlState.setFilter("church_id", churchId)}
      onRowClick={(row) => router.push(`/members/visitors/${row.id}`)}
      toolbar={
        <PermissionGuard permissions={[PERMISSIONS.MEMBERS.CREATE]}>
          <Button onClick={() => router.push("/members/visitors/create")}>
            <Plus className="mr-2 h-4 w-4" />
            {t("members.visitors.actions.new_visitor")}
          </Button>
        </PermissionGuard>
      }
      enableSelection={false} enableSorting
      emptyMessage={t("members.visitors.messages.empty_message")}
    />
  );
}
