"use client"

import { useState, useEffect, useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Plus, Users, Download, UserPen } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

// Importar validación con Zod
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { teamSchema, type TeamFormData } from "@/lib/validations"
import { apiClient } from "@/lib/api-client"
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { ColorSelectField } from "@/components/forms/ColorSelectField";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { PermissionGuard, usePermissions } from "@/components/auth/permission-guard";
import { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/data-table";
import { PaginatedResponse } from "@/lib/searchCriteriaBuilder";
import FormMemberTeams from "@/app/[locale]/(dashboard)/teams/form-member-teams";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import ChurchField from "@/components/forms/ChurchField";
import { useBreadcrumbs } from "@/context/BreadcrumbContext";
import { useTranslation } from "@/context/i18n-context";


interface Teams {
  id: number
  name: string
  color: string
  members: MembersTeam[]
  apkDownloadUrl: string
}

interface MembersTeam {
  id: number,
  member: Members
}

interface Members {
  id: number
  firstName: string
  lastName: string
  color: string
}

function TeamsPageContent() {
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  const [selectedTeam, setSelectedTeam] = useState<any>(null)
  const [teams, setTeams] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalTeams, setTotalTeams] = useState<number>(0)
  const [pageSize, setPageSize] = useState<number>(10)
  const [searchTerm, setSearchTerm] = useState("")

  const [error, setError] = useState<string | null>(null)
  const { toast } = useToast()
  const { t } = useTranslation()
  const permission = usePermissions()

  const canEdit = permission.hasPermission('edit_teams')
  const canDelete = permission.hasPermission('delete_teams')
  const [isDialogOpenMember, setIsDialogOpenMember] = useState(false)
  const [selectedTeamId, setSelectedTeamId] = useState<number | null>(null)
  const [onReload, setOnReload] = useState<number>(0)

  // Configurar react-hook-form con Zod
  const form = useForm({
    resolver: zodResolver(teamSchema),
    defaultValues: {
      name: "",
      color: "",
      apkDownloadUrl: "",
    },
  })

  const columns: ColumnDef<Teams>[] = useMemo(() => [
    {
      accessorKey: 'name',
      header: t("teams.table.name"),
      cell: ({ row }: { row: any }) => {
        return (
          <div className="space-y-1">
            {row.original.name}
          </div>
        )
      }
    },
    {
      accessorKey: "members",
      header: t("teams.table.members"),
      cell: ({ row }: { row: any }) => {
        return (
          <div className="flex">
            {row.original.members.map((member: MembersTeam, index: number) => (
              <Tooltip key={index}>
                <TooltipTrigger asChild>
                  <Avatar className='ring-background ring-2 transition-all duration-300 ease-in-out'>
                    <AvatarFallback className='text-xs' style={{ backgroundColor: member.member.color }}>
                      {member.member.firstName[0]}
                      {member.member.lastName[0]}
                    </AvatarFallback>
                  </Avatar>
                </TooltipTrigger>
                <TooltipContent>{member.member.firstName} {member.member.lastName}</TooltipContent>
              </Tooltip>
            ))}
            <div>
              <Button className="rounded-full h-10 w-10" title={t("teams.table.add_member")} variant="outline" onClick={() => {
                setSelectedTeamId(row.original.id)
                setIsDialogOpenMember(true)
              }}>
                {row.original.members.length > 0 ? <UserPen /> : <Plus />}
              </Button>
            </div>
          </div>
        )
      }
    }
  ], [t])

  // API Functions
  const fetchTeams = async () => {
    try {
      setLoading(true)
      setError(null)

      const params = new URLSearchParams({
        page: currentPage.toString(),
        perPage: pageSize.toString(),
        ...(searchTerm && { search: searchTerm })
      })

      const response = await fetch(`/api/teams?${params}`)
      if (!response.ok) throw new Error(t("teams.messages.load_error"))

      const data: PaginatedResponse<Teams> = await response.json()
      setTeams(data.data)
      setTotalTeams(data.total)
      setTotalPages(data.total)

    } catch (err) {
      toast({
        title: "Error",
        description: t("teams.messages.load_error_desc"),
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  // Load teams data on component mount
  useEffect(() => {
    fetchTeams()
  }, [currentPage, searchTerm, pageSize, onReload])


  // Función para manejar el envío del formulario
  const onSubmit = async (data: TeamFormData) => {
    try {
      setLoading(true)
      if (selectedTeam) {
        // Update existing team
        await apiClient.teams.update(selectedTeam.id, data)
        toast({
          title: t("teams.messages.update_success"),
          description: t("teams.messages.update_success_desc"),
        })
      } else {
        // Create new team
        await apiClient.teams.create(data)
        toast({
          title: t("teams.messages.create_success"),
          description: t("teams.messages.create_success_desc"),
        })
      }

      setIsDialogOpen(false)
      setSelectedTeam(null)
      form.reset()
      await fetchTeams() // Reload the teams list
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

  const handleEdit = (team: any) => {
    setSelectedTeam(team)
    // Llenar el formulario con los datos del equipo
    form.reset({
      name: team.name,
      color: team.color || "",
      apkDownloadUrl: team.apkDownloadUrl || "",
    })
    setIsDialogOpen(true)
  }

  const handleDelete = async (teamId: number | string) => {
    try {
      setLoading(true)
      const response = await fetch(`/teams/${teamId}`, {
        method: 'DELETE'
      })
      if (!response.ok) {
        throw new Error(t("teams.messages.delete_error"))
      }

      toast({
        title: t("teams.messages.delete_success"),
        description: t("teams.messages.delete_success_desc"),
        variant: "destructive",
      })
      await fetchTeams() // Reload the teams list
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

  const handleDownloadAPK = (url: string, teamName: string) => {
    if (url) {
      window.open(url, "_blank")
      toast({
        title: t("teams.messages.download_start"),
        description: t("teams.messages.download_desc", { teamName }),
      })
    } else {
      toast({
        title: t("teams.messages.apk_not_available"),
        description: t("teams.messages.apk_not_available_desc"),
        variant: "destructive",
      })
    }
  }

  const { setBreadcrumbs } = useBreadcrumbs()
  useEffect(() => {
    setBreadcrumbs([{
      label: t("teams.page.breadcrumbs"),
    }])
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [setBreadcrumbs]);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t("teams.page.title")}</h1>
          <p className="text-muted-foreground">{t("teams.page.description")}</p>
        </div>
      </div>

      {/* Estadísticas */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t("teams.stats.total_teams")}</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{teams.length}</div>
            <p className="text-xs text-muted-foreground">{t("teams.stats.total_desc")}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t("teams.stats.active_teams")}</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{teams.filter(t => t.isActive !== false).length}</div>
            <p className="text-xs text-muted-foreground">{t("teams.stats.active_desc")}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t("teams.stats.with_leader")}</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{teams.filter(t => t.leaderId).length}</div>
            <p className="text-xs text-muted-foreground">{t("teams.stats.leader_desc")}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t("teams.stats.apps")}</CardTitle>
            <Download className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{teams.filter(t => t.apkDownloadUrl).length}</div>
            <p className="text-xs text-muted-foreground">{t("teams.stats.apps_desc")}</p>
          </CardContent>
        </Card>
      </div>


      {/* DataTable with integrated filters and actions */}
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
          pageSize: pageSize,
          total: totalTeams,
          onPageChange: setCurrentPage,
          onPageSizeChange: (pageSize) => {
            setPageSize(pageSize)
          }
        }}
        toolbar={
          <PermissionGuard permissions={['create_teams']}>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button
                  onClick={() => {
                    setSelectedTeam(null)
                    form.reset()
                  }}
                >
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
                      <div className="space-y-2">
                        <FormField
                          control={form.control}
                          name="name"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>{t("teams.form.name_label")}</FormLabel>
                              <FormControl>
                                <Input placeholder={t("teams.form.name_placeholder")}
                                  className={form.formState.errors.name ? "border-red-500" : ""} {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      <div className="space-y-2">
                        <ColorSelectField control={form.control} name="color" label={t("teams.form.color_label")} />
                      </div>
                      <div className="space-y-2">
                        <ChurchField form={form} name="churchId" label={t("teams.form.church_label")} />
                      </div>
                      <div className="space-y-2">
                        <FormField
                          control={form.control}
                          name="apkDownloadUrl"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>{t("teams.form.apk_label")}</FormLabel>
                              <FormControl>
                                <Input placeholder={t("teams.form.apk_placeholder")}
                                  className={form.formState.errors.apkDownloadUrl ? "border-red-500" : ""}  {...field} />
                              </FormControl>
                              <FormDescription>
                                {t("teams.form.apk_desc")}
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button type="submit" disabled={form.formState.isSubmitting}>
                        {form.formState.isSubmitting ? t("teams.form.submitting") : selectedTeam ? t("teams.form.submit_edit") : t("teams.form.submit_create")}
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