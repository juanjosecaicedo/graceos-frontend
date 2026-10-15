"use client";

import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Plus, Users, ShieldCheck, UserCheck, Crown } from "lucide-react";
import {
  PermissionGuard,
  usePermissions,
} from "@/components/auth/permission-guard";
import { DataTable } from "@/components/data-table";
import { useTranslation } from "@/context/i18n-context";
import { useTeams } from "@/modules/teams/hooks/useTeamsQueries";
import { useTeamsMutations } from "@/modules/teams/hooks/useTeamsMutations";
import { getTeamColumns } from "@/modules/teams/components/team-columns";
import TeamForm from "@/modules/teams/components/team-form";
import FormMemberTeams from "@/modules/teams/components/form-member-teams";
import type {
  Filters,
  TeamMember,
  TeamAttributes,
  CreateTeamData,
  UpdateTeamData,
} from "@/modules/teams/types";
import type { ApiResource } from "@/types/Api";
import { handleGenericFilterChange } from "@/lib/utils";

type Team = ApiResource<TeamAttributes>;

interface MemberDialogState {
  open: boolean;
  teamId: number | null;
  churchId: number | null;
  members: TeamMember[];
}

const INITIAL_MEMBER_DIALOG: MemberDialogState = {
  open: false,
  teamId: null,
  churchId: null,
  members: [],
};

function TeamStatsCards({
  totalTeams,
  teams,
}: {
  totalTeams: number;
  teams: Team[];
}) {
  const { t } = useTranslation();

  const totalMembers = useMemo(() => {
    return teams.reduce(
      (acc, t) => acc + (t.attributes.members?.length ?? 0),
      0,
    );
  }, [teams]);

  const totalLeaders = useMemo(() => {
    return teams.reduce((acc, team) => {
      const leaders = (team.attributes.members ?? []).filter(
        (m) => m.attributes.is_leader,
      ).length;
      return acc + leaders;
    }, 0);
  }, [teams]);

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {/* Card 1: Total Equipos */}
      <Card className="border-border/80 shadow-2xs hover:shadow-xs hover:border-primary/30 transition-all duration-200">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            {t("teams.stats.total_teams")}
          </CardTitle>
          <div className="size-9 rounded-xl bg-primary/10 text-primary border border-primary/20 flex items-center justify-center shrink-0">
            <Users className="size-4" />
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-extrabold tracking-tight text-foreground">
              {totalTeams}
            </span>
            <Badge
              variant="outline"
              className="text-[11px] font-medium bg-primary/5 text-primary border-primary/20"
            >
              Ministerios
            </Badge>
          </div>
          <Progress value={100} className="h-1.5" />
          <p className="text-xs text-muted-foreground">
            {t("teams.stats.total_desc")}
          </p>
        </CardContent>
      </Card>

      {/* Card 2: Equipos Activos */}
      <Card className="border-border/80 shadow-2xs hover:shadow-xs hover:border-emerald-500/30 transition-all duration-200">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            {t("teams.stats.active_teams")}
          </CardTitle>
          <div className="size-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 flex items-center justify-center shrink-0">
            <ShieldCheck className="size-4" />
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-extrabold tracking-tight text-foreground">
              {totalTeams}
            </span>
            <Badge
              variant="outline"
              className="text-[11px] font-medium bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25"
            >
              Activos
            </Badge>
          </div>
          <Progress
            value={100}
            className="h-1.5"
            indicatorClassName="bg-emerald-500"
          />
          <p className="text-xs text-muted-foreground">
            {t("teams.stats.active_desc")}
          </p>
        </CardContent>
      </Card>

      {/* Card 3: Total Miembros */}
      <Card className="border-border/80 shadow-2xs hover:shadow-xs hover:border-purple-500/30 transition-all duration-200">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Total Integrantes
          </CardTitle>
          <div className="size-9 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20 flex items-center justify-center shrink-0">
            <UserCheck className="size-4" />
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-extrabold tracking-tight text-foreground">
              {totalMembers}
            </span>
            <Badge
              variant="outline"
              className="text-[11px] font-medium bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/25"
            >
              Servidores
            </Badge>
          </div>
          <Progress
            value={100}
            className="h-1.5"
            indicatorClassName="bg-purple-500"
          />
          <p className="text-xs text-muted-foreground">
            Miembros asignados a equipos
          </p>
        </CardContent>
      </Card>

      {/* Card 4: Líderes */}
      <Card className="border-border/80 shadow-2xs hover:shadow-xs hover:border-blue-500/30 transition-all duration-200">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Líderes de Equipo
          </CardTitle>
          <div className="size-9 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 flex items-center justify-center shrink-0">
            <Crown className="size-4" />
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-extrabold tracking-tight text-foreground">
              {totalLeaders}
            </span>
            <Badge
              variant="outline"
              className="text-[11px] font-medium bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/25"
            >
              Encargados
            </Badge>
          </div>
          <Progress
            value={100}
            className="h-1.5"
            indicatorClassName="bg-blue-500"
          />
          <p className="text-xs text-muted-foreground">
            Líderes coordinando equipos
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

export default function TeamsContent() {
  const { t } = useTranslation();
  const permissions = usePermissions();
  const canEdit = permissions.hasPermission("edit_teams");
  const canDelete = permissions.hasPermission("delete_teams");

  const [filters, setFilters] = useState<Filters>({ page: 1, per_page: 10 });
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);
  const [memberDialog, setMemberDialog] = useState<MemberDialogState>(
    INITIAL_MEMBER_DIALOG,
  );

  const { data, isLoading } = useTeams(filters);
  const {
    create,
    update,
    destroy,
    isLoading: isMutating,
  } = useTeamsMutations();

  const teams: Team[] = data?.data ?? [];
  const totalItems = data?.meta?.total ?? 0;

  const columns = useMemo(
    () =>
      getTeamColumns({
        t,
        onManageMembers: (teamId, churchId, members) =>
          setMemberDialog({ open: true, teamId, churchId, members }),
      }),
    [t],
  );

  const handleCreate = async (formData: CreateTeamData) => {
    await create.mutateAsync(formData);
    setIsFormOpen(false);
  };

  const handleUpdate = async (formData: CreateTeamData) => {
    if (!selectedTeam) return;
    await update.mutateAsync({
      id: selectedTeam.id,
      ...formData,
    } as UpdateTeamData);
    setIsFormOpen(false);
    setSelectedTeam(null);
  };

  const handleEdit = (team: Team) => {
    setSelectedTeam(team);
    setIsFormOpen(true);
  };

  const handleDelete = async (id: string | number) => {
    await destroy.mutateAsync(String(id));
  };

  const handleDialogClose = () => {
    setIsFormOpen(false);
    setSelectedTeam(null);
  };

  return (
    <div className="flex flex-col gap-6">
      <TeamStatsCards totalTeams={totalItems} teams={teams} />

      <DataTable
        columns={columns}
        data={teams}
        filters={[]}
        loading={isLoading || isMutating}
        searchKey="name"
        searchPlaceholder={t("teams.table.search")}
        onEdit={canEdit ? handleEdit : undefined}
        onDelete={canDelete ? handleDelete : undefined}
        pagination={{
          page: filters.page ?? 1,
          pageSize: filters.per_page ?? 10,
          total: totalItems,
          onPageChange: (page) => setFilters((prev) => ({ ...prev, page })),
          onPageSizeChange: (per_page) =>
            setFilters((prev) => ({ ...prev, per_page, page: 1 })),
        }}
        onChangeChurch={(churchId) => {
          handleGenericFilterChange("church_id", churchId, setFilters);
        }}
        toolbar={
          <PermissionGuard permissions={["create_teams"]}>
            <Dialog
              open={isFormOpen}
              onOpenChange={(v) => {
                if (!v) handleDialogClose();
              }}
            >
              <DialogTrigger asChild>
                <Button
                  size="sm"
                  onClick={() => {
                    setSelectedTeam(null);
                    setIsFormOpen(true);
                  }}
                >
                  <Plus data-icon="inline-start" />
                  {t("teams.table.new_team")}
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[450px]">
                <DialogHeader>
                  <DialogTitle>
                    {selectedTeam
                      ? t("teams.form.edit_title")
                      : t("teams.form.create_title")}
                  </DialogTitle>
                  <DialogDescription>
                    {selectedTeam
                      ? t("teams.form.edit_desc")
                      : t("teams.form.create_desc")}
                  </DialogDescription>
                </DialogHeader>
                <TeamForm
                  key={selectedTeam?.id ?? "create"}
                  mode={selectedTeam ? "edit" : "create"}
                  defaultValues={
                    selectedTeam
                      ? {
                          name: selectedTeam.attributes.name,
                          color: selectedTeam.attributes.color,
                          church_id: selectedTeam.attributes.church_id,
                        }
                      : undefined
                  }
                  onSubmit={selectedTeam ? handleUpdate : handleCreate}
                  isSubmitting={create.isPending || update.isPending}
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
        open={memberDialog.open}
        onClose={() => setMemberDialog(INITIAL_MEMBER_DIALOG)}
        teamId={memberDialog.teamId}
        teamChurchId={memberDialog.churchId}
        initialMembers={memberDialog.members}
      />
    </div>
  );
}
