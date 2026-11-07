"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/data-table";
import { Plus, UserCheck } from "lucide-react";
import { PermissionGuard, usePermissions } from "@/components/auth/permission-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { useMembers } from "@/modules/members/hooks/useMembersQueries";
import { useMembersMutations } from "@/modules/members/hooks/useMembersMutations";
import { getVisitorColumns } from "./vistor-columns";
import { useTranslation } from "@/context/i18n-context";
import type { Filters, MemberResource } from "@/modules/members/types/members";

export default function VisitorsContent() {
  const router = useRouter();
  const { hasPermission } = usePermissions();
  const { t } = useTranslation();

  const [filters, setFilters] = useState<Filters>({
    page: 1,
    perPage: 15,
    is_visitor: true,
    search: undefined,
    church_id: undefined,
  });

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
      loading={isLoading}
      pagination={{
        page: filters.page ?? 1,
        pageSize: filters.perPage ?? 15,
        total: data?.meta?.total ?? 0,
        onPageChange: (page) => setFilters((prev) => ({ ...prev, page })),
        onPageSizeChange: (perPage) => setFilters((prev) => ({ ...prev, perPage, page: 1 })),
      }}
      onDelete={canDelete ? async (id) => { await destroy.mutateAsync(id); } : undefined}
      actions={
        canEdit
          ? (visitor: MemberResource) => (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-emerald-600 hover:text-emerald-700"
                title={t("members.visitors.actions.convert_to_member")}
                disabled={convertToMember.isPending}
                onClick={(e) => {
                  e.stopPropagation();
                  convertToMember.mutate(visitor.id);
                }}
              >
                <UserCheck className="h-4 w-4" />
              </Button>
            )
          : undefined
      }
      showConfirmOnDelete
      enableColumnVisibility
      onRefresh={refetch}
      onChangeChurch={(churchId) => setFilters((prev) => ({ ...prev, church_id: churchId ? Number(churchId) : undefined, page: 1 }))}
      onSearchChange={(search) => setFilters((prev) => ({ ...prev, search: search || undefined, page: 1 }))}
      onRowClick={(row) => router.push(`/members/visitors/${row.id}`)}
      toolbar={
        <PermissionGuard permissions={[PERMISSIONS.MEMBERS.CREATE]}>
          <Button onClick={() => router.push("/members/visitors/create")}>
            <Plus className="mr-2 h-4 w-4" />
            {t("members.visitors.actions.new_visitor")}
          </Button>
        </PermissionGuard>
      }
      enableSelection={false}
      enableSorting
      emptyMessage={t("members.visitors.messages.empty_message")}
    />
  );
}
