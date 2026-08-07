"use client"

import { useState, useEffect, useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Plus, Users } from "lucide-react"
import { PermissionGuard, usePermissions } from "@/components/auth/permission-guard"
import { DataTable } from "@/components/data-table"
import { useTranslation } from "@/context/i18n-context"
import { useBreadcrumbs } from "@/context/BreadcrumbContext"
import { useTeams } from "@/modules/teams/hooks/useTeamsQueries"
import { useTeamsMutations } from "@/modules/teams/hooks/useTeamsMutations"
import { getTeamColumns } from "@/modules/teams/components/team-columns"
import TeamForm from "@/modules/teams/components/team-form"
import FormMemberTeams from "@/modules/teams/components/form-member-teams"
import type { Filters, TeamMember, TeamAttributes, CreateTeamData, UpdateTeamData } from "@/modules/teams/types"
import type { ApiResource } from "@/types/Api"
import { handleGenericFilterChange } from "@/lib/utils"

type Team = ApiResource<TeamAttributes>

interface MemberDialogState {
  open: boolean
  teamId: number | null
  churchId: number | null
  members: TeamMember[]
}

const INITIAL_MEMBER_DIALOG: MemberDialogState = {
  open: false,
  teamId: null,
  churchId: null,
  members: [],
}

export default function TeamsContent() {
  const { t } = useTranslation()
  const { setBreadcrumbs } = useBreadcrumbs()
  const permissions = usePermissions()
  const canEdit = permissions.hasPermission('edit_teams')
  const canDelete = permissions.hasPermission('delete_teams')

  const [filters, setFilters] = useState<Filters>({ page: 1, per_page: 10 })
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null)
  const [memberDialog, setMemberDialog] = useState<MemberDialogState>(INITIAL_MEMBER_DIALOG)

  const { data, isLoading } = useTeams(filters)
  const { create, update, destroy, isLoading: isMutating } = useTeamsMutations()

  useEffect(() => {
    setBreadcrumbs([{ label: t("teams.page.breadcrumbs") }])
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [setBreadcrumbs])

  const teams: Team[] = data?.data ?? []
  const totalItems = data?.meta?.total ?? 0

  const columns = useMemo(() => getTeamColumns({
    t,
    onManageMembers: (teamId, churchId, members) =>
      setMemberDialog({ open: true, teamId, churchId, members }),
  }), [t])

  const handleCreate = async (formData: CreateTeamData) => {
    await create.mutateAsync(formData)
    setIsFormOpen(false)
  }

  const handleUpdate = async (formData: CreateTeamData) => {
    if (!selectedTeam) return
    await update.mutateAsync({ id: selectedTeam.id, ...formData } as UpdateTeamData)
    setIsFormOpen(false)
    setSelectedTeam(null)
  }

  const handleEdit = (team: Team) => {
    setSelectedTeam(team)
    setIsFormOpen(true)
  }

  const handleDelete = async (id: string | number) => {
    await destroy.mutateAsync(String(id))
  }

  const handleDialogClose = () => {
    setIsFormOpen(false)
    setSelectedTeam(null)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{t("teams.page.title")}</h1>
        <p className="text-muted-foreground">{t("teams.page.description")}</p>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t("teams.stats.total_teams")}</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalItems}</div>
            <p className="text-xs text-muted-foreground">{t("teams.stats.total_desc")}</p>
          </CardContent>
        </Card>
      </div>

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
          onPageChange: (page) => setFilters(prev => ({ ...prev, page })),
          onPageSizeChange: (per_page) => setFilters(prev => ({ ...prev, per_page, page: 1 })),
        }}
        onChangeChurch={(churchId) => {
          handleGenericFilterChange("church_id", churchId, setFilters);
        }}
        toolbar={
          <PermissionGuard permissions={['create_teams']}>
            <Dialog open={isFormOpen} onOpenChange={(v) => { if (!v) handleDialogClose() }}>
              <DialogTrigger asChild>
                <Button onClick={() => { setSelectedTeam(null); setIsFormOpen(true) }}>
                  <Plus className="mr-2 h-4 w-4" />
                  {t("teams.table.new_team")}
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                  <DialogTitle>
                    {selectedTeam ? t("teams.form.edit_title") : t("teams.form.create_title")}
                  </DialogTitle>
                  <DialogDescription>
                    {selectedTeam ? t("teams.form.edit_desc") : t("teams.form.create_desc")}
                  </DialogDescription>
                </DialogHeader>
                <TeamForm
                  key={selectedTeam?.id ?? 'create'}
                  mode={selectedTeam ? 'edit' : 'create'}
                  defaultValues={selectedTeam ? {
                    name: selectedTeam.attributes.name,
                    color: selectedTeam.attributes.color,
                    church_id: selectedTeam.attributes.church_id,
                  } : undefined}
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
  )
}
