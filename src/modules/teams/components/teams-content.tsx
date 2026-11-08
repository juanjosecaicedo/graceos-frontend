"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Plus } from "lucide-react";
import { PermissionGuard, usePermissions } from "@/components/auth/permission-guard";
import { DataTable } from "@/components/data-table";
import { handleGenericFilterChange } from "@/lib/utils";
import { TeamStatsCards } from "./team-stats-cards";
import TeamForm from "./team-form";
import FormMemberTeams from "./form-member-teams";
import { useTeamsContentState } from "../hooks/useTeamsContentState";

export default function TeamsContent() {
  const s = useTeamsContentState();
  const permissions = usePermissions();
  const canEdit = permissions.hasPermission("edit_teams");
  const canDelete = permissions.hasPermission("delete_teams");

  return (
    <div className="flex flex-col gap-6">
      <TeamStatsCards totalTeams={s.totalItems} teams={s.teams} />

      <DataTable
        columns={s.columns}
        data={s.teams}
        filters={[]}
        loading={s.isLoading}
        searchKey="name"
        searchPlaceholder={s.t("teams.table.search")}
        onEdit={canEdit ? s.handleEdit : undefined}
        onDelete={canDelete ? s.handleDelete : undefined}
        pagination={{
          page: s.filters.page ?? 1,
          pageSize: s.filters.per_page ?? 10,
          total: s.totalItems,
          onPageChange: (page) => s.setFilters((prev) => ({ ...prev, page })),
          onPageSizeChange: (per_page) => s.setFilters((prev) => ({ ...prev, per_page, page: 1 })),
        }}
        onChangeChurch={(churchId) => handleGenericFilterChange("church_id", churchId, s.setFilters)}
        toolbar={
          <PermissionGuard permissions={["create_teams"]}>
            <Dialog open={s.isFormOpen} onOpenChange={(v) => { if (!v) s.handleDialogClose(); }}>
              <DialogTrigger asChild>
                <Button size="sm" onClick={() => { s.setSelectedTeam(null); s.setIsFormOpen(true); }}>
                  <Plus data-icon="inline-start" />
                  {s.t("teams.table.new_team")}
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[450px]">
                <DialogHeader>
                  <DialogTitle>{s.selectedTeam ? s.t("teams.form.edit_title") : s.t("teams.form.create_title")}</DialogTitle>
                  <DialogDescription>{s.selectedTeam ? s.t("teams.form.edit_desc") : s.t("teams.form.create_desc")}</DialogDescription>
                </DialogHeader>
                <TeamForm
                  key={s.selectedTeam?.id ?? "create"}
                  mode={s.selectedTeam ? "edit" : "create"}
                  defaultValues={s.selectedTeam ? {
                    name: s.selectedTeam.attributes.name,
                    color: s.selectedTeam.attributes.color,
                    church_id: s.selectedTeam.attributes.church_id,
                  } : undefined}
                  onSubmit={s.selectedTeam ? s.handleUpdate : s.handleCreate}
                  isSubmitting={s.isSubmitting}
                />
              </DialogContent>
            </Dialog>
          </PermissionGuard>
        }
        showConfirmOnDelete={true}
        enableSelection={false}
        enableSorting={true}
        enableColumnOrdering
        storageKey="teams_table"
        enableColumnSizing
        timestamps
      />

      <FormMemberTeams
        open={s.memberDialog.open}
        onClose={() => s.setMemberDialog(s.INITIAL_MEMBER_DIALOG)}
        teamId={s.memberDialog.teamId}
        teamChurchId={s.memberDialog.churchId}
        initialMembers={s.memberDialog.members}
      />
    </div>
  );
}
