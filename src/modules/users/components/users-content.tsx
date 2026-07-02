"use client"

import { useState, useEffect, useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Plus, UserIcon, Crown, Settings } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { PermissionGuard, usePermissions } from "@/components/auth/permission-guard"
import { DataTable, type DataTableFilter } from "@/components/data-table"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { userPasswordSchema, UserPasswordFormData } from "@/modules/users/validations"
import { useTranslation } from "@/context/i18n-context"
import { handleGenericFilterChange, STATUS } from "@/lib/utils"
import PasswordField from "@/components/forms/PasswordField"
import { Form } from "@/components/ui/form"
import { useBreadcrumbs } from "@/context/BreadcrumbContext"
import { useUsers } from "@/modules/users/hooks/useUsersQueries"
import { useUsersMutations } from "@/modules/users/hooks/useUsersMutations"
import type { Filters, UserResource, Role, PaginatedResponse, UsersCollection } from "@/modules/users/types"
import { getUserColumns } from "@/modules/users/components/user-columns"
import AssignChurches from "@/modules/users/components/assign-churches"
import { useQueryClient } from "@tanstack/react-query"
import { userKeys } from "@/lib/cache/user-keys"
import { useRouter } from "next/navigation"
import { DialogFooter } from "@/components/ui/dialog"

function UserStatsCards({ usersData }: { usersData: UsersCollection | undefined }) {
  const { t } = useTranslation()
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">{t("users.stats.total_users")}</CardTitle>
          <UserIcon className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{usersData?.meta?.total}</div>
          <p className="text-xs text-muted-foreground">{t("users.stats.total_users_desc")}</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">{t("users.stats.system_roles")}</CardTitle>
          <Crown className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{usersData?.meta?.roles}</div>
          <p className="text-xs text-muted-foreground">{t("users.stats.system_roles_desc")}</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">{t("users.stats.roles_assign")}</CardTitle>
          <Settings className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{usersData?.meta?.roles_assign}</div>
          <p className="text-xs text-muted-foreground">{t("users.stats.roles_assign_desc")}</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">{t("users.stats.active_users")}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{usersData?.meta?.active_users}</div>
          <p className="text-xs text-muted-foreground">
            {usersData?.meta && (
              <span>
                {t("users.stats.active_users_desc", {
                  percentage: usersData?.meta.total > 0
                    ? Math.round((usersData?.meta?.active_users / usersData?.meta?.total) * 100)
                    : 0
                })}
              </span>
            )}
          </p>
        </CardContent>
      </Card>
    </div>
  )
}

export default function UsersContent() {
  const { t } = useTranslation()
  const router = useRouter()
  const { toast } = useToast()
  const permissions = usePermissions()
  const canEdit = permissions.hasPermission("edit_users")
  const canDelete = permissions.hasPermission("delete_users")

  const [isDialogPasswordOpen, setIsDialogPasswordOpen] = useState(false)
  const [selectedUser, setSelectedUser] = useState<UserResource | null>(null)
  const [roles, setRoles] = useState<Role[]>([])
  const [userToAssignChurch, setUserToAssignChurch] = useState<{
    user: UserResource
    showDialog: boolean
    churchIds: number[]
  } | null>(null)

  const [filtersData, setFiltersData] = useState<Filters>({
    search: '',
    role_id: 'all',
    is_active: 'all',
    page: 1,
    per_page: 10,
  })

  const queryClient = useQueryClient()
  const { data: usersData, isLoading: loadingUsers } = useUsers(filtersData)
  const { destroy, isLoading: mutationLoading } = useUsersMutations()

  const users = useMemo(() => usersData?.data || [], [usersData])
  const pagination = useMemo(() => ({
    page: usersData?.meta.current_page || 1,
    pageSize: usersData?.meta.per_page || 10,
    total: usersData?.meta.total || 0,
  }), [usersData])

  const getStatusLabel = (status: string) => {
    const statuses: Record<string, string> = {
      1: t("users.status.active"),
      0: t("users.status.inactive"),
    }
    return statuses[status] || status
  }

  const fetchRoles = async () => {
    try {
      const response = await fetch('/api/roles/field')
      if (!response.ok) throw new Error('Failed to fetch roles')
      const data: PaginatedResponse<Role> = await response.json()
      setRoles(data.data)
    } catch {
      toast({
        title: t("common.error"),
        description: t("users.messages.fetch_roles_error"),
        variant: "destructive",
      })
    }
  }

  useEffect(() => {
    fetchRoles()
  }, [])

  const { setBreadcrumbs } = useBreadcrumbs()
  useEffect(() => {
    setBreadcrumbs([{ label: t("users.title") }])
  }, [t])

  const handleEdit = (user: UserResource) => {
    router.push(`users/${user.id}/edit`)
  }

  const handleDelete = async (id: string) => {
    try {
      await destroy.mutateAsync(id)
    } catch {
      // error handled by mutation
    }
  }

  const handleManualRefresh = async () => {
    await queryClient.invalidateQueries({ queryKey: userKeys.list(filtersData) })
  }

  const formPassword = useForm<UserPasswordFormData>({
    resolver: zodResolver(userPasswordSchema),
    defaultValues: {
      password: "",
      confirmPassword: "",
    }
  })

  const onSubmitPassword = async (data: UserPasswordFormData) => {
    if (!selectedUser) return
    try {
      const response = await fetch(`/api/users/${selectedUser.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!response.ok) throw new Error('Failed to update password')
      toast({
        title: t("users.messages.password_updated"),
        description: t("users.messages.password_updated_desc"),
      })
      setIsDialogPasswordOpen(false)
      setSelectedUser(null)
      formPassword.reset({ password: "", confirmPassword: "" })
    } catch {
      toast({
        title: t("common.error"),
        description: t("users.messages.password_update_error"),
        variant: "destructive",
      })
    }
  }

  const columns = getUserColumns({
    t,
    onAssignChurches: (user, churchIds) => {
      setUserToAssignChurch({ user, showDialog: true, churchIds })
    },
    onActiveChange: async (user, checked) => {
      const queryKey = userKeys.list(filtersData)
      const previous = queryClient.getQueryData(queryKey)

      queryClient.setQueryData(queryKey, (old: UsersCollection | undefined) => {
        if (!old) return old
        return {
          ...old,
          data: old.data.map((u: UserResource) =>
            u.id === user.id
              ? { ...u, attributes: { ...u.attributes, is_active: checked } }
              : u
          ),
        }
      })

      try {
        await fetch(`/api/users/${user.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ is_active: checked }),
        })
        queryClient.invalidateQueries({ queryKey })
      } catch {
        queryClient.setQueryData(queryKey, previous)
        toast({
          title: t("common.error"),
          description: t("users.messages.status_update_error"),
          variant: "destructive",
        })
      }
    },
  })

  const filters: DataTableFilter[] = [
    {
      key: "role",
      label: t("users.filters.role"),
      value: filtersData.role_id || "all",
      onChange: (value) => handleGenericFilterChange('role_id', value, setFiltersData),
      options: [
        { label: t("users.filters.all_roles"), value: "all" },
        ...roles.map((role) => ({ label: role.attributes.name, value: role.id }))
      ]
    },
    {
      key: "status",
      label: t("users.filters.status"),
      value: filtersData.is_active || "all",
      onChange: (value) => handleGenericFilterChange('is_active', value, setFiltersData),
      options: [
        { label: t("users.filters.all_statuses"), value: "all" },
        ...STATUS.map(s => ({ ...s, label: getStatusLabel(s.value) }))
      ]
    }
  ]

  const loading = loadingUsers || mutationLoading

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t("users.title")}</h1>
          <p className="text-muted-foreground">{t("users.description")}</p>
        </div>
      </div>

      <UserStatsCards usersData={usersData} />

      <DataTable
        columns={columns}
        data={users}
        searchKey="name"
        searchPlaceholder={t("users.filters.search")}
        filters={filters}
        loading={loading}
        onEdit={canEdit ? handleEdit : undefined}
        onDelete={canDelete ? handleDelete : undefined}
        onRefresh={handleManualRefresh}
        pagination={{
          page: pagination.page,
          pageSize: pagination.pageSize,
          total: pagination.total,
          onPageChange: (page) => handleGenericFilterChange('page', page, setFiltersData),
          onPageSizeChange: (pageSize) => handleGenericFilterChange('per_page', pageSize, setFiltersData)
        }}
        onSearchChange={(value) => handleGenericFilterChange('search', value, setFiltersData)}
        toolbar={
          <PermissionGuard permissions={["create_users"]}>
            <Button onClick={() => router.push('users/new')}>
              <Plus className="mr-2 h-4 w-4" />
              {t("users.actions.new_user")}
            </Button>
          </PermissionGuard>
        }
        enableColumnVisibility={true}
        enableSelection={false}
        enableSorting={true}
        showConfirmOnDelete={true}
        emptyMessage={t("users.messages.empty_message")}
      />

      <AssignChurches
        userToAssignChurch={userToAssignChurch}
        setUserToAssignChurchAction={setUserToAssignChurch}
      />

      <Dialog open={isDialogPasswordOpen} onOpenChange={setIsDialogPasswordOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("users.password_dialog.title")}</DialogTitle>
          </DialogHeader>
          <Form {...formPassword}>
            <form onSubmit={formPassword.handleSubmit(onSubmitPassword)} className="space-y-6">
              <div className="space-y-2">
                <PasswordField
                  control={formPassword.control}
                  name="password"
                  label={t("users.password_dialog.password")}
                  autoComplete="new-password"
                />
              </div>
              <div className="space-y-2">
                <PasswordField
                  control={formPassword.control}
                  name="confirmPassword"
                  label={t("users.password_dialog.confirm_password")}
                  autoComplete="new-password"
                />
              </div>
              <DialogFooter>
                <Button type="submit" disabled={formPassword.formState.isSubmitting}>
                  {formPassword.formState.isSubmitting
                    ? t("users.form.saving")
                    : t("users.password_dialog.change_button")}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
