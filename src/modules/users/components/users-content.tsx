"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PermissionGuard, usePermissions } from "@/components/auth/permission-guard";
import { DataTable, type DataTableFilter } from "@/components/data-table";
import { useTranslation } from "@/context/i18n-context";
import { handleGenericFilterChange, STATUS } from "@/lib/utils";
import { getUserColumns } from "@/modules/users/components/user-columns";
import AssignChurches from "@/modules/users/components/assign-churches";
import { UserStatsCards } from "@/modules/users/components/users-stats-cards";
import { useUsersTableState } from "@/modules/users/hooks/useUsersTableState";

export default function UsersContent() {
  const { t, locale } = useTranslation();
  const router = useRouter();
  const permissions = usePermissions();
  const canEdit = permissions.hasPermission("edit_users");
  const canDelete = permissions.hasPermission("delete_users");
  const state = useUsersTableState();

  const columns = useMemo(() => getUserColumns({
    t,
    onAssignChurches: (user, churchIds) => state.setUserToAssignChurch({ user, showDialog: true, churchIds }),
    onActiveChange: state.handleActiveChange,
  }), [t, state]);

  const filters: DataTableFilter[] = [
    {
      key: "role", label: t("users.filters.role"), value: state.filtersData.roles || [], isMulti: true,
      onChange: (v) => handleGenericFilterChange("roles", v, state.setFiltersData),
      options: state.roles.map((r) => ({ label: r.attributes.name, value: r.attributes.name })),
    },
    {
      key: "status", label: t("users.filters.status"), value: state.filtersData.is_active || "all",
      onChange: (v) => handleGenericFilterChange("is_active", v, state.setFiltersData),
      options: [
        { label: t("users.filters.all_statuses"), value: "all" },
        ...STATUS.map((s) => ({ ...s, label: s.value === "1" ? t("users.status.active") : t("users.status.inactive") })),
      ],
    },
  ];

  const meta = state.usersData?.meta;
  const pagination = {
    page: meta?.current_page || 1, pageSize: meta?.per_page || 10, total: meta?.total || 0,
    onPageChange: (p: number) => handleGenericFilterChange("page", p, state.setFiltersData),
    onPageSizeChange: (ps: number) => handleGenericFilterChange("per_page", ps, state.setFiltersData),
  };

  return (
    <div className="flex flex-col gap-6">
      <UserStatsCards usersData={state.usersData} isLoading={state.loadingUsers} />
      <DataTable
        columns={columns} data={state.users} searchKey="name" searchPlaceholder={t("users.filters.search")}
        filters={filters} loading={state.loadingUsers || state.mutationLoading}
        onEdit={canEdit ? (u) => router.push(`/${locale}/users/${u.id}/edit`) : undefined}
        onDelete={canDelete ? (id) => state.handleDelete(id) : undefined}
        onRefresh={state.handleRefresh} pagination={pagination}
        onSearchChange={(v) => handleGenericFilterChange("search", v, state.setFiltersData)}
        toolbar={
          <PermissionGuard permissions={["create_users"]}>
            <Button onClick={() => router.push(`/${locale}/users/create`)}>
              <Plus data-icon="inline-start" />{t("users.actions.new_user")}
            </Button>
          </PermissionGuard>
        }
        enableColumnVisibility enableColumnOrdering storageKey="users_table" enableColumnSizing
        enableSelection={false} enableSorting showConfirmOnDelete emptyMessage={t("users.messages.empty_message")} timestamps
      />
      <AssignChurches userToAssignChurch={state.userToAssignChurch} setUserToAssignChurchAction={state.setUserToAssignChurch} />
    </div>
  );
}
