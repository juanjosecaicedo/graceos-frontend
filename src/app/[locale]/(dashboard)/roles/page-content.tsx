"use client";

import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { usePermissions } from "@/components/auth/permission-guard";
import { useTranslation } from "@/context/i18n-context";
import { useRolesPageState } from "@/modules/roles/hooks/useRolesPageState";
import { RolesStatsCards } from "@/modules/roles/components/roles-stats-cards";
import { RolesListCard } from "@/modules/roles/components/roles-list-card";
import { PermissionsMatrixTable } from "@/modules/roles/components/permissions-matrix-table";
import { RoleFormDialog } from "@/modules/roles/components/role-form-dialog";

export default function RolesPage() {
  const { t } = useTranslation();
  const { hasPermission } = usePermissions();
  const canCreate = hasPermission("create_roles");
  const canEdit = hasPermission("edit_roles");
  const canDelete = hasPermission("delete_roles");

  const state = useRolesPageState();
  const roles = state.data?.data ?? [];

  if (state.isLoading) {
    return (
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold tracking-tight">{t("roles.page_title")}</h1>
          <p className="text-sm text-muted-foreground">{t("roles.page_desc")}</p>
        </div>
        <div className="flex items-center justify-center py-16">
          <div className="flex flex-col items-center gap-3">
            <Spinner className="size-8 text-primary" />
            <p className="text-sm text-muted-foreground">{t("roles.loading")}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex flex-col gap-0.5">
          <h1 className="text-2xl font-bold tracking-tight">{t("roles.page_title")}</h1>
          <p className="text-sm text-muted-foreground">{t("roles.page_desc")}</p>
        </div>
        {canCreate && (
          <Button onClick={state.openCreate} size="sm" className="shrink-0">
            <Plus data-icon="inline-start" />
            {t("roles.create_button")}
          </Button>
        )}
      </div>

      <RolesStatsCards meta={state.data?.meta} />

      <RolesListCard
        roles={roles}
        canCreate={canCreate}
        canEdit={canEdit}
        canDelete={canDelete}
        expandedRoles={state.expandedRoles}
        onToggleExpanded={state.toggleExpanded}
        onOpenCreate={state.openCreate}
        onEdit={state.openEdit}
        onDuplicate={state.openDuplicate}
        onDelete={(id) => state.destroy.mutate(id)}
      />

      <PermissionsMatrixTable
        matrixData={state.matrixData}
        isLoading={state.matrixLoading}
        search={state.permissionSearch}
        onSearchChange={state.setPermissionSearch}
        filteredGroups={state.filteredGroups}
        onToggle={(roleId, permKey) => state.togglePermission.mutate({ role_id: roleId, permission_name: permKey })}
        isPendingToggle={state.togglePermission.isPending}
      />

      <RoleFormDialog
        open={state.isDialogOpen}
        onOpenChange={state.setIsDialogOpen}
        selectedRole={state.selectedRole}
        form={state.form}
        onSubmit={state.onSubmit}
      />
    </div>
  );
}
