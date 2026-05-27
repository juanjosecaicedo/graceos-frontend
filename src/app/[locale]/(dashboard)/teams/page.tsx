"use client"

import { useState, useEffect, useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Plus, Users, UserPen } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { useForm } from "react-hook-form"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { ColorSelectField } from "@/components/forms/ColorSelectField"
import { ProtectedRoute } from "@/components/auth/protected-route"
import { PermissionGuard, usePermissions } from "@/components/auth/permission-guard"
import { ColumnDef } from "@tanstack/react-table"
import { DataTable } from "@/components/data-table"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import FormMemberTeams from "@/app/[locale]/(dashboard)/teams/form-member-teams"
import ChurchField from "@/components/forms/ChurchField"
import { useBreadcrumbs } from "@/context/BreadcrumbContext"
import { useTranslation } from "@/context/i18n-context"
import type { ApiCollection } from "@/types/Api"
import type { TeamMember } from "@/app/[locale]/(dashboard)/teams/form-member-teams"

interface TeamMemberItem {
  id: string
  type: string
  attributes: {
    team_id: number
    member_id: number
    is_leader: boolean
    member: {
      data: {
        first_name: string
        last_name: string
        email: string
        color: string
      }
    }
  }
}

interface TeamAttributes {
  name: string
  color: string
  church_id: number
  members: TeamMemberItem[]
  created_at: string
  updated_at: string
}

interface Team extends TeamAttributes {
  id: string
}

interface TeamFormValues {
  name: string
  color: string
  church_id: number | undefined
}

function toTeamMember(item: TeamMemberItem): TeamMember {
  return {
    team_member_id: item.id,
    id: String(item.attributes.member_id),
    first_name: item.attributes.member.data.first_name,
    last_name: item.attributes.member.data.last_name,
    email: item.attributes.member.data.email,
    color: item.attributes.member.data.color,
    is_leader: item.attributes.is_leader,
  }
}

function TeamsPageContent() {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null)
  const [teams, setTeams] = useState<Team[]>([])
  const [loading, setLoading] = useState(true)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalItems, setTotalItems] = useState(0)
  const [pageSize, setPageSize] = useState(10)
  const [searchTerm, setSearchTerm] = useState("")
  const [isDialogOpenMember, setIsDialogOpenMember] = useState(false)
  const [selectedTeamId, setSelectedTeamId] = useState<number | null>(null)
  const [selectedTeamMembers, setSelectedTeamMembers] = useState<TeamMember[]>([])
  const [onReload, setOnReload] = useState(0)

  const { toast } = useToast()
  const { t } = useTranslation()
  const permission = usePermissions()

  const canEdit = permission.hasPermission('edit_teams')
  const canDelete = permission.hasPermission('delete_teams')

  const form = useForm<TeamFormValues>({
    defaultValues: {
      name: "",
      color: "",
      church_id: undefined,
    },
  })

  const columns: ColumnDef<Team>[] = useMemo(() => [
    {
      accessorKey: 'name',
      header: t("teams.table.name"),
    },
    {
      id: 'members',
      header: t("teams.table.members"),
      cell: ({ row }) => {
        const team = row.original
        return (
          <div className="flex items-center gap-1">
            {team.members.map(m => (
              <Tooltip key={m.id}>
                <TooltipTrigger asChild>
                  <Avatar className="ring-background ring-2 h-8 w-8">
                    <AvatarFallback
                      className="text-xs"
                      style={{ backgroundColor: m.attributes.member.data.color }}
                    >
                      {m.attributes.member.data.first_name[0]}
                      {m.attributes.member.data.last_name[0]}
                    </AvatarFallback>
                  </Avatar>
                </TooltipTrigger>
                <TooltipContent>
                  {m.attributes.member.data.first_name} {m.attributes.member.data.last_name}
                  {m.attributes.is_leader && " ★"}
                </TooltipContent>
              </Tooltip>
            ))}
            <Button
              className="rounded-full h-8 w-8"
              title={t("teams.table.add_member")}
              variant="outline"
              onClick={() => {
                setSelectedTeamId(Number(team.id))
                setSelectedTeamMembers(team.members.map(toTeamMember))
                setIsDialogOpenMember(true)
              }}
            >
              {team.members.length > 0 ? <UserPen className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            </Button>
          </div>
        )
      },
    },
  ], [t])

  const fetchTeams = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams({
        page: currentPage.toString(),
        per_page: pageSize.toString(),
        ...(searchTerm && { search: searchTerm }),
      })
      const response = await fetch(`/api/teams?${params}`)
      if (!response.ok) throw new Error(t("teams.messages.load_error"))

      const result: ApiCollection<TeamAttributes> = await response.json()
      setTeams(result.data.map(item => ({ id: item.id, ...item.attributes })))
      setTotalItems(result.meta.total)
    } catch {
      toast({
        title: "Error",
        description: t("teams.messages.load_error_desc"),
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTeams()
  }, [currentPage, searchTerm, pageSize, onReload])

  const onSubmit = async (formData: TeamFormValues) => {
    try {
      setLoading(true)
      if (selectedTeam) {
        const response = await fetch(`/api/teams/${selectedTeam.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        })
        if (!response.ok) {
          const err = await response.json()
          throw new Error(err.message || t("teams.messages.update_error"))
        }
        toast({ title: t("teams.messages.update_success"), description: t("teams.messages.update_success_desc") })
      } else {
        const response = await fetch('/api/teams', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        })
        if (!response.ok) {
          const err = await response.json()
          throw new Error(err.message || t("teams.messages.create_error"))
        }
        toast({ title: t("teams.messages.create_success"), description: t("teams.messages.create_success_desc") })
      }
      setIsDialogOpen(false)
      setSelectedTeam(null)
      form.reset()
      await fetchTeams()
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : "Error al procesar la solicitud",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (team: Team) => {
    setSelectedTeam(team)
    form.reset({
      name: team.name,
      color: team.color,
      church_id: team.church_id,
    })
    setIsDialogOpen(true)
  }

  const handleDelete = async (teamId: number | string) => {
    try {
      setLoading(true)
      const response = await fetch(`/api/teams/${teamId}`, { method: 'DELETE' })
      if (!response.ok) throw new Error(t("teams.messages.delete_error"))
      toast({
        title: t("teams.messages.delete_success"),
        description: t("teams.messages.delete_success_desc"),
        variant: "destructive",
      })
      await fetchTeams()
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : t("teams.messages.delete_error"),
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const { setBreadcrumbs } = useBreadcrumbs()
  useEffect(() => {
    setBreadcrumbs([{ label: t("teams.page.breadcrumbs") }])
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [setBreadcrumbs])

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t("teams.page.title")}</h1>
          <p className="text-muted-foreground">{t("teams.page.description")}</p>
        </div>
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
        loading={loading}
        searchKey="name"
        searchPlaceholder={t("teams.table.search")}
        onEdit={canEdit ? handleEdit : undefined}
        onDelete={canDelete ? handleDelete : undefined}
        onRefresh={fetchTeams}
        pagination={{
          page: currentPage,
          pageSize,
          total: totalItems,
          onPageChange: setCurrentPage,
          onPageSizeChange: setPageSize,
        }}
        toolbar={
          <PermissionGuard permissions={['create_teams']}>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={() => { setSelectedTeam(null); form.reset() }}>
                  <Plus className="mr-2 h-4 w-4" />
                  {t("teams.table.new_team")}
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                  <DialogTitle>{selectedTeam ? t("teams.form.edit_title") : t("teams.form.create_title")}</DialogTitle>
                  <DialogDescription>
                    {selectedTeam ? t("teams.form.edit_desc") : t("teams.form.create_desc")}
                  </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)}>
                    <div className="grid gap-4 py-4">
                      <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>{t("teams.form.name_label")}</FormLabel>
                            <FormControl>
                              <Input placeholder={t("teams.form.name_placeholder")} {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <ColorSelectField control={form.control} name="color" label={t("teams.form.color_label")} />
                      <ChurchField form={form} name="church_id" label={t("teams.form.church_label")} />
                    </div>
                    <DialogFooter>
                      <Button type="submit" disabled={form.formState.isSubmitting}>
                        {form.formState.isSubmitting
                          ? t("teams.form.submitting")
                          : selectedTeam ? t("teams.form.submit_edit") : t("teams.form.submit_create")}
                      </Button>
                    </DialogFooter>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </PermissionGuard>
        }
        showConfirmOnDelete={true}
        enableSelection={false}
        enableSorting={true}
      />

      <FormMemberTeams
        isDialogOpenMember={isDialogOpenMember}
        setIsDialogOpenMember={setIsDialogOpenMember}
        selectedTeamId={selectedTeamId}
        setSelectedTeamId={setSelectedTeamId}
        initialTeamMembers={selectedTeamMembers}
        setOnReload={setOnReload}
      />
    </div>
  )
}

export default function TeamsPage() {
  return (
    <ProtectedRoute requiredPermissions={['view_teams']}>
      <TeamsPageContent />
    </ProtectedRoute>
  )
}
