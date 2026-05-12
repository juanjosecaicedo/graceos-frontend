"use client"

import {useState, useEffect, useMemo} from "react"
import {Card, CardContent, CardHeader, CardTitle} from "@/components/ui/card"
import {Button} from "@/components/ui/button"
import {Input} from "@/components/ui/input"
import {Label} from "@/components/ui/label"
import {Badge} from "@/components/ui/badge"
import {Avatar, AvatarFallback, AvatarImage} from "@/components/ui/avatar"
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {Textarea} from "@/components/ui/textarea"
import {Plus, Mail, Phone, UserIcon, Crown, Settings, EyeOffIcon, EyeIcon} from "lucide-react"
import {useToast} from "@/hooks/use-toast"
import {ProtectedRoute} from "@/components/auth/protected-route"
import {PermissionGuard, usePermissions} from "@/components/auth/permission-guard"
import {DataTable, type DataTableFilter} from "@/components/data-table"
import type {ColumnDef} from "@tanstack/react-table"

// Importar validación con Zod
import {useForm} from "react-hook-form"
import {zodResolver} from "@hookform/resolvers/zod"
import {userPasswordSchema, userSchema} from "@/lib/validations"
import {useTranslation} from "@/context/i18n-context";
import {handleGenericFilterChange, STATUS} from "@/lib/utils";
import PasswordField from "@/components/forms/PasswordField";
import {Form} from "@/components/ui/form";
import {z} from "zod";
import {ColorSelectField} from "@/components/forms/ColorSelectField";
import {Checkbox} from "@/components/ui/checkbox";
import {useBreadcrumbs} from "@/context/BreadcrumbContext";
import {useAuth} from "@/context/auth-context";
import {useUsers} from "@/hooks/queries/useUsers";
import {Filters, User} from "@/types/users";
import {useUsersMutations} from "@/hooks/mutations/useUsersMutations";
import {Tooltip, TooltipContent, TooltipTrigger} from "@/components/ui/tooltip";
import AssignChurches from "@/app/[locale]/(dashboard)/users/components/assign-churches";
import {queryClient} from "@/lib/cache/queryClient";
import {userKeys} from "@/lib/cache/user-keys";

interface Role {
  id: number
  name: string
  color: string
  systemRole?: boolean
}

interface PaginatedResponse<T> {
  data: T[]
  page: number
  perPage: number
  total: number
}

function UsersPageContent() {
  const {t} = useTranslation()
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isDialogPasswordOpen, setIsDialogPasswordOpen] = useState(false)
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [roles, setRoles] = useState<Role[]>([])
  const [totalUsers, setTotalUsers] = useState(0)
  const {toast} = useToast()
  const [isVisible, setIsVisible] = useState(false)
  const [filtersData, setFiltersData] = useState<Filters>({
    search: '',
    roleId: 'all',
    page: 1,
    perPage: 10,
  })

  const permissions = usePermissions()
  const canEdit = permissions.hasPermission("edit_users")
  const canDelete = permissions.hasPermission("delete_users")
  const [userToAssignChurch, setUserToAssignChurch] = useState<{
    user: User,
    showDialog: boolean,
    churchIds: number[]
  } | null>(null)

  const getStatusLabel = (status: string) => {
    const statuses: Record<string, string> = {
      activo: t("users.status.active"),
      inactivo: t("users.status.inactive"),
      pendiente: t("users.status.pending"),
    }
    return statuses[status] || status
  }

  // Column definitions for the DataTable
  const {user} = useAuth()
  const columns: ColumnDef<User>[] = [
    {
      accessorKey: "firstName",
      header: t("users.columns.user"),
      cell: ({row}) => {
        const user = row.original
        return (
          <div className="flex items-center space-x-3">
            <Avatar>
              {user.avatar ? (
                <AvatarImage
                  src={user.avatar || "/placeholder.svg"}
                  alt={`${user.firstName} ${user.lastName}`}
                />
              ) : (
                <AvatarFallback style={{backgroundColor: user.color}}>
                  {user.firstName[0]}
                  {user.lastName[0]}
                </AvatarFallback>
              )}
            </Avatar>
            <div>
              <div className="text-nowrap font-medium">
                {user.firstName} {user.lastName}
              </div>
            </div>
          </div>
        )
      }
    },
    {
      accessorKey: "email",
      header: t("users.columns.contact"),
      cell: ({row}) => {
        const user = row.original
        return (
          <div className="space-y-1">
            <div className="flex items-center text-sm">
              <Mail className="mr-1 h-3 w-3"/>
              {user.email}
            </div>
            <div className="flex items-center text-sm text-muted-foreground">
              <Phone className="mr-1 h-3 w-3"/>
              {user.phone}
            </div>
          </div>
        )
      }
    },
    {
      accessorKey: "roleId",
      header: t("users.columns.role"),
      cell: ({row}) => {
        const {role} = row.original
        return (
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 rounded-full" style={{backgroundColor: role?.color}}/>
            <Badge
              variant={role?.systemRole ? "default" : "secondary"}
              className="flex items-center space-x-1"
            >
              {role?.systemRole ? <Crown className="h-3 w-3"/> : <Settings className="h-3 w-3"/>}
              <span className="text-nowrap">{role?.name}</span>
            </Badge>
          </div>
        )
      }
    },
    {
      accessorKey: "church",
      header: t("users.columns.assigned_churches"),
      cell: ({row}) => {
        const {assignedChurches, isGlobal} = row.original
        if (isGlobal) {
          return (
            <Badge
              variant="default"
              className="text-nowrap"
            >
              {t("users.columns.all_churches")}
            </Badge>
          )
        }
        return (

          <div className="flex flex-wrap gap-2">
            {assignedChurches?.map((church, key) => (
              <Badge
                key={key}
                variant="secondary"
                className="text-nowrap"
              >
                {church.name}
              </Badge>
            ))}

            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="link" size="sm" onClick={() => {
                  setUserToAssignChurch({
                    user: row.original,
                    showDialog: true,
                    churchIds: assignedChurches?.map((church) => church.id) || []
                  })
                }}><Plus/></Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>{t("users.columns.assign_churches")}</p>
              </TooltipContent>
            </Tooltip>
          </div>
        )
      }
    },
    {
      accessorKey: "status",
      header: t("users.columns.status"),
      cell: ({row}) => {
        const user = row.original
        return (
          <Badge
            variant={
              user.status === "activo"
                ? "default"
                : user.status === "inactivo"
                  ? "destructive"
                  : "secondary"
            }
          >
            {getStatusLabel(user.status)}
          </Badge>
        )
      }
    },
    {
      accessorKey: "isGlobal",
      header: t("users.columns.global"),
      cell: ({row}) => {
        const {isGlobal} = row.original
        return (
          <Badge
            variant={
              isGlobal
                ? "default"
                : "secondary"
            }
          >
            {isGlobal ? t("users.columns.yes") : t("users.columns.no")}
          </Badge>
        )
      }
    }
  ]

  // Filters configuration for the DataTable
  const filters: DataTableFilter[] = [
    {
      key: "role",
      label: t("users.filters.role"),
      value: filtersData.roleId || "all",
      onChange: (value) => {
        handleGenericFilterChange('roleId', value, setFiltersData)
      },
      options: [
        {label: t("users.filters.all_roles"), value: "all"},
        ...roles.map((role) => ({
          label: role.name,
          value: role.id.toString()
        }))
      ]
    },
    {
      key: "status",
      label: t("users.filters.status"),
      value: filtersData.status || "all",
      onChange: (value) => {
        handleGenericFilterChange('status', value, setFiltersData)
      },
      options: [
        {label: t("users.filters.all_statuses"), value: "all"},
        ...STATUS.map(s => ({ ...s, label: getStatusLabel(s.value) }))
      ]
    }
  ]

  // API Functions

  const {data: usersData, isLoading: loadingUsers} = useUsers(filtersData)
  const {create, update, destroy, isLoading: mutationLoading} = useUsersMutations()

  const users = useMemo(() => usersData?.data || [], [usersData])
  const pagination = useMemo(() => ({
    page: usersData?.page || 1,
    pageSize: usersData?.perPage || 10,
    total: usersData?.total || 0,
  }), [users])

  const fetchRoles = async () => {
    try {
      const response = await fetch('/api/roles')
      if (!response.ok) throw new Error('Failed to fetch roles')

      const data: PaginatedResponse<Role> = await response.json()
      setRoles(data.data)
    } catch (error) {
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


  // Configurar react-hook-form con Zod
  const form = useForm({
    resolver: zodResolver(!selectedUser ? userSchema : userSchema.partial()),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      roleId: "",
      status: "pendiente" as const,
      color: "#3B82F6",
      notes: "",
      password: selectedUser ? undefined : "",
      requestNewPassword: selectedUser ? undefined : false,
    }
  })

  // Función para manejar el envío del formulario
  const handleSubmit = async (data: any) => {
    try {
      if (selectedUser) {
        // Update existing user - only include password if it's truthy
        const updateData = { ...data };
        if (!updateData.password || updateData.password.trim() === "") {
          delete updateData.password;
        }
        
        await update.mutateAsync({
          id: selectedUser.id,
          ...updateData
        })
      } else {
        // Create new user
        await create.mutateAsync(data)
      }

      // Refresh users list
      form.reset()
      setIsDialogOpen(false)
      setSelectedUser(null)
    } catch (error) {
      console.error("Error submitting form:", error)
    }
  }

  const handleEdit = (user: User) => {

    setSelectedUser(user)
    form.reset({
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      phone: user.phone || "",
      roleId: user.roleId.toString(),
      status: user.status || "pendiente",
      color: user.color,
      notes: user.notes || "",
      isGlobal: user.isGlobal || false,
      // @ts-ignore
      password: undefined, // Reset password field to avoid validation issues
    })
    setIsDialogOpen(true)
  }

  useEffect(() => {
    console.log("Errores del formulario:", form.formState.errors);
  }, [form.formState.errors]);


  const handleDelete = async (id: number | string) => {
    try {
      await destroy.mutateAsync(id as string)
    } catch (error) {
      console.error("Error deleting user:", error)
    }
  }

  const formPassword = useForm<z.infer<typeof userPasswordSchema>>({
    resolver: zodResolver(userPasswordSchema),
    defaultValues: {
      password: "",
      confirmPassword: "",
    }
  })

  const onSubmitPassword = async (data: z.infer<typeof userPasswordSchema>) => {

    if (!selectedUser) {
      return
    }
    try {
      const response = await fetch(`/api/users/${selectedUser.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })

      if (!response.ok) throw new Error('Failed to update password')

      toast({
        title: t("users.messages.password_updated"),
        description: t("users.messages.password_updated_desc"),
      })

      setIsDialogPasswordOpen(false)
      setSelectedUser(null)
      formPassword.reset({
        password: "",
        confirmPassword: "",
      })
    } catch (e) {
      toast({
        title: t("common.error"),
        description: t("users.messages.password_update_error"),
        variant: "destructive",
      })
    }
  }

  const resetForm = () => {
    form.reset({
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      roleId: "",
      status: "activo" as const,
      notes: "",
      isGlobal: false,
    })
  }

  const {setBreadcrumbs} = useBreadcrumbs()
  useEffect(() => {
    setBreadcrumbs([{
      label: t("users.title"),
    }])
  }, [t]);


const handleManualRefresh = async () => {
  await queryClient.invalidateQueries({
    queryKey: userKeys.list(filtersData),
  })
}

  const loading = loadingUsers || mutationLoading

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t("users.title")}</h1>
          <p className="text-muted-foreground">{t("users.description")}</p>
        </div>
      </div>

      {/* Estadísticas */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t("users.stats.total_users")}</CardTitle>
            <UserIcon className="h-4 w-4 text-muted-foreground"/>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalUsers}</div>
            <p className="text-xs text-muted-foreground">{t("users.stats.total_users_desc")}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t("users.stats.system_roles")}</CardTitle>
            <Crown className="h-4 w-4 text-muted-foreground"/>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{roles.filter((role) => role.systemRole).length}</div>
            <p className="text-xs text-muted-foreground">{t("users.stats.system_roles_desc")}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t("users.stats.custom_roles")}</CardTitle>
            <Settings className="h-4 w-4 text-muted-foreground"/>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{roles.filter((role) => !role.systemRole).length}</div>
            <p className="text-xs text-muted-foreground">{t("users.stats.custom_roles_desc")}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t("users.stats.active_users")}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{users.filter((user) => user.status === "activo").length}</div>
            <p className="text-xs text-muted-foreground">
              {t("users.stats.active_users_desc", { percentage: totalUsers > 0 ? Math.round((users.filter((user) => user.status === "activo").length / totalUsers) * 100) : 0 })}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* DataTable with integrated filters and actions */}
      <DataTable
        columns={columns}
        data={users}
        searchKey="firstName"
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
          onPageChange: (page) => {
            handleGenericFilterChange('page', page, setFiltersData)
          },
          onPageSizeChange: (pageSize) => {
            handleGenericFilterChange('perPage', pageSize, setFiltersData)
          }
        }}
        onSearchChange={(value) => {
          handleGenericFilterChange('search', value, setFiltersData)
        }}
        toolbar={
          <PermissionGuard permissions={["create_users"]}>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button
                  onClick={() => {
                    setSelectedUser(null)
                    resetForm()
                  }}
                >
                  <Plus className="mr-2 h-4 w-4"/>
                  {t("users.actions.new_user")}
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>{selectedUser ? t("users.form.edit_title") : t("users.form.create_title")}</DialogTitle>
                  <DialogDescription>
                    {selectedUser
                      ? t("users.form.edit_description")
                      : t("users.form.create_description")}
                  </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(handleSubmit)}>
                    <div className="grid gap-4 py-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="firstName">{t("users.form.first_name")}</Label>
                          <Input
                            id="firstName"
                            placeholder={t("users.form.first_name_placeholder")}
                            {...form.register("firstName")}
                            className={form.formState.errors.firstName ? "border-red-500" : ""}
                          />
                          {form.formState.errors.firstName && (
                            <p className="text-sm text-red-500">{form.formState.errors.firstName.message}</p>
                          )}
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="lastName">{t("users.form.last_name")}</Label>
                          <Input
                            id="lastName"
                            placeholder={t("users.form.last_name_placeholder")}
                            {...form.register("lastName")}
                            className={form.formState.errors.lastName ? "border-red-500" : ""}
                          />
                          {form.formState.errors.lastName && (
                            <p className="text-sm text-red-500">{form.formState.errors.lastName.message}</p>
                          )}
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="email">{t("users.form.email")}</Label>
                          <Input
                            id="email"
                            type="email"
                            placeholder={t("users.form.email_placeholder")}
                            {...form.register("email")}
                            className={form.formState.errors.email ? "border-red-500" : ""}
                          />
                          {form.formState.errors.email && (
                            <p className="text-sm text-red-500">{form.formState.errors.email.message}</p>
                          )}
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="phone">{t("users.form.phone")}</Label>
                          <Input
                            id="phone"
                            type="tel"
                            placeholder={t("users.form.phone_placeholder")}
                            {...form.register("phone")}
                            className={form.formState.errors.phone ? "border-red-500" : ""}
                          />
                          {form.formState.errors.phone && (
                            <p className="text-sm text-red-500">{form.formState.errors.phone.message}</p>
                          )}
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="col-span-1 space-y-2">
                          <Label htmlFor="roleId">{t("users.form.role")}</Label>
                          { /* @ts-ignore */}
                          <Select value={form.watch("roleId")}
                                  onValueChange={(value) => form.setValue("roleId", value)}>
                            <SelectTrigger className={form.formState.errors.roleId ? "border-red-500" : ""}>
                              <SelectValue placeholder={t("users.form.select_role")}/>
                            </SelectTrigger>
                            <SelectContent>
                              {roles.map((role) => (
                                <SelectItem key={role.id} value={role.id.toString()}>
                                  <div className="flex items-center space-x-2">
                                    <div className="w-3 h-3 rounded-full" style={{backgroundColor: role.color}}/>
                                    <span>{role.name}</span>
                                    {role.systemRole ? <Crown className="h-3 w-3"/> : <Settings className="h-3 w-3"/>}
                                  </div>
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          {form.formState.errors.roleId && (
                            <p className="text-sm text-red-500">{form.formState.errors.roleId.message}</p>
                          )}
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="status">{t("users.form.status")}</Label>
                          <Select
                            value={form.watch("status")}
                            onValueChange={(value) => form.setValue("status", value as any)}
                          >
                            <SelectTrigger className={form.formState.errors.status ? "border-red-500" : ""}>
                              <SelectValue placeholder={t("users.form.select_status")}/>
                            </SelectTrigger>
                            <SelectContent>
                              {STATUS.map((status, index) => (
                                <SelectItem key={index} value={status.value}>
                                  {status.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          {form.formState.errors.status && (
                            <p className="text-sm text-red-500">{form.formState.errors.status.message}</p>
                          )}
                        </div>
                      </div>
                      {!selectedUser && (
                        <div className="space-y-2">
                          <Label htmlFor="password">{t("users.form.password")}</Label>
                          <div className='relative'>
                            <Input autoComplete="current-password" id="password" type={isVisible ? 'text' : 'password'}
                                   placeholder={t("users.form.password")} className='pe-9' {...form.register("password")}/>
                            <Button
                              variant='ghost'
                              size='icon'
                              onClick={() => setIsVisible(prevState => !prevState)}
                              className='text-muted-foreground focus-visible:ring-ring/50 absolute inset-y-0 end-0 rounded-s-none hover:bg-transparent'
                              type="button"
                            >
                              {isVisible ? <EyeOffIcon/> : <EyeIcon/>}
                              <span className='sr-only'>{isVisible ? 'Hide password' : 'Show password'}</span>
                            </Button>
                          </div>
                        </div>
                      )}

                      <div className="space-y-2">
                        <ColorSelectField control={form.control} name="color" label={t("users.form.color")} onColorChange={(color) => {
                        }}/>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="notes">{t("users.form.notes")}</Label>
                        <Textarea
                          id="notes"
                          placeholder={t("users.form.notes_placeholder")}
                          rows={3}
                          {...form.register("notes")}
                        />
                      </div>
                      {user?.isGlobal && (
                        <div>
                          <Label
                            className="hover:bg-accent/50 flex items-start gap-3 rounded-lg border p-3 has-[[aria-checked=true]]:border-primary has-[[aria-checked=true]]:bg-blue-50 dark:has-[[aria-checked=true]]:border-blue-900 dark:has-[[aria-checked=true]]:bg-blue-950">
                            <Checkbox
                              id="toggle-2"
                              className="data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=checked]:text-white dark:data-[state=checked]:border-blue-700 dark:data-[state=checked]:bg-blue-700"
                              {...form.register("isGlobal")}
                              checked={form.watch("isGlobal")}
                              onCheckedChange={(checked: boolean) => {
                                form.setValue("isGlobal", checked)
                              }}
                            />
                            <div className="grid gap-1.5 font-normal">
                              <p className="text-sm leading-none font-medium">
                                {t("users.form.global_user")}
                              </p>
                              <p className="text-muted-foreground text-sm">
                                {t("users.form.global_user_desc")}
                              </p>
                            </div>
                          </Label>
                        </div>
                      )}
                      <div>

                      </div>
                    </div>
                    <DialogFooter>
                      {selectedUser && (
                        <Button variant="outline" type="button" onClick={() => {
                          setIsDialogOpen(false)
                          setIsDialogPasswordOpen(true)
                        }}>{t("users.actions.change_password")}</Button>
                      )}
                      <Button type="submit" disabled={form.formState.isSubmitting}>
                        {form.formState.isSubmitting
                          ? t("users.form.saving")
                          : selectedUser
                            ? t("users.form.update_button")
                            : t("users.form.create_button")}
                      </Button>
                    </DialogFooter>
                  </form>
                </Form>

              </DialogContent>
            </Dialog>

            <Dialog open={isDialogPasswordOpen} onOpenChange={setIsDialogPasswordOpen}>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{t("users.password_dialog.title")}</DialogTitle>
                </DialogHeader>
                <Form {...formPassword}>
                  <form onSubmit={formPassword.handleSubmit(onSubmitPassword)} className="space-y-6">
                    <div className="space-y-2">
                      <PasswordField control={formPassword.control} name="password" label={t("users.password_dialog.password")}
                                     autoComplete="new-password"/>

                    </div>
                    <div className="space-y-2">
                      <PasswordField control={formPassword.control} name="confirmPassword" label={t("users.password_dialog.confirm_password")}
                                     autoComplete="new-password"/>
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

            <AssignChurches userToAssignChurch={userToAssignChurch} setUserToAssignChurchAction={setUserToAssignChurch}/>
          </PermissionGuard>
        }
        enableColumnVisibility={true}
        enableSelection={false}
        enableSorting={true}
        showConfirmOnDelete={true}
        emptyMessage={t("users.messages.empty_message")}></DataTable>
    </div>
  )
}

export default function UsersPage() {
  return (
    <ProtectedRoute requiredPermissions={["view_users"]}>
      <UsersPageContent/>
    </ProtectedRoute>
  )
}
