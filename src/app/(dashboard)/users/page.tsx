"use client"

import {useState, useEffect} from "react"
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
import {Plus, Mail, Phone, MapPin, User, Crown, Settings, EyeOffIcon, EyeIcon} from "lucide-react"
import {useToast} from "@/hooks/use-toast"
import {ProtectedRoute} from "@/components/auth/protected-route"
import {PermissionGuard, usePermissions} from "@/components/auth/permission-guard"
import {DataTable, type DataTableFilter} from "@/components/data-table"
import type {ColumnDef} from "@tanstack/react-table"

// Importar validación con Zod
import {useForm} from "react-hook-form"
import {zodResolver} from "@hookform/resolvers/zod"
import {userPasswordSchema, userSchema} from "@/lib/validations"
import {STATUS} from "@/lib/utils";
import PasswordField from "@/components/forms/PasswordField";
import {Form, FormControl, FormField, FormItem, FormLabel, FormMessage} from "@/components/ui/form";
import {z} from "zod";
import {ColorSelectField} from "@/components/forms/ColorSelectField";
import {Checkbox} from "@/components/ui/checkbox";
import ChurchField from "@/components/forms/ChurchField";
import {useBreadcrumbs} from "@/context/BreadcrumbContext";
import {useAuth} from "@/context/auth-context";

// Types for API responses
interface User {
  id: number
  churchId: number | null
  church: Church | null
  firstName: string
  lastName: string
  email: string
  phone?: string
  avatar?: string
  color: string,
  roleId: string
  role: Role
  status: "activo" | "inactivo" | "pendiente"
  address: string
  notes: string
  isGlobal: boolean
  createdAt?: string
  updatedAt?: string
}

interface Church {
  name: string
  type: string
}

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
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isDialogPasswordOpen, setIsDialogPasswordOpen] = useState(false)
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterRole, setFilterRole] = useState("all")
  const [filterStatus, setFilterStatus] = useState("all")
  const [users, setUsers] = useState<User[]>([])
  const [roles, setRoles] = useState<Role[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [totalPages, setTotalPages] = useState(1)
  const [totalUsers, setTotalUsers] = useState(0)
  const {toast} = useToast()
  const [isVisible, setIsVisible] = useState(false)
  const [userToDelete, setUserToDelete] = useState<number | string | null>(null)

  const permissions = usePermissions()

  const canEdit = permissions.hasPermission("edit_users")
  const canDelete = permissions.hasPermission("delete_users")

  // Column definitions for the DataTable
  const columns: ColumnDef<User>[] = [
    {
      accessorKey: "firstName",
      header: "Usuario",
      cell: ({row}) => {
        const user = row.original

        const roleInfo = getRoleInfo(user.roleId)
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
              <div className="font-medium">
                {user.firstName} {user.lastName}
              </div>
              <div className="text-sm text-muted-foreground flex items-center">
                <MapPin className="mr-1 h-3 w-3"/>
                {user.address}
              </div>
            </div>
          </div>
        )
      }
    },
    {
      accessorKey: "email",
      header: "Contacto",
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
      header: "Rol",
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
              <span>{role?.name}</span>
            </Badge>
          </div>
        )
      }
    },
    {
      accessorKey: "church",
      header: "Iglesia",
      cell: ({row}) => {
        const {church} = row.original
        return (
          <Badge
            variant={
              church
                ? "default"
                : "secondary"
            }
          >
            {church ? church.name : 'No tiene asignada'}
          </Badge>
        )
      }
    },
    {
      accessorKey: "status",
      header: "Estado",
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
      header: "Global",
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
            {isGlobal ? 'SI' : 'NO'}
          </Badge>
        )
      }
    }
  ]

  // Filters configuration for the DataTable
  const filters: DataTableFilter[] = [
    {
      key: "role",
      label: "Filtrar por rol",
      value: filterRole,
      onChange: setFilterRole,
      options: [
        {label: "Todos los roles", value: "all"},
        ...roles.map((role) => ({
          label: role.name,
          value: role.id.toString()
        }))
      ]
    },
    {
      key: "status",
      label: "Filtrar por estado",
      value: filterStatus,
      onChange: setFilterStatus,
      options: [
        {label: "Todos los estados", value: "all"},
        ...STATUS
      ]
    }
  ]

  // API Functions
  const fetchUsers = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams({
        page: currentPage.toString(),
        perPage: pageSize.toString(),
        ...(searchTerm && {search: searchTerm}),
        ...(filterStatus !== "all" && {status: filterStatus})
      })

      const response = await fetch(`/api/users?${params}`)

      if (!response.ok) throw new Error('Failed to fetch users')

      const data: PaginatedResponse<User> = await response.json()
      setUsers(data.data)
      setTotalPages(data.total)
      setTotalUsers(data.total)
    } catch (error) {
      console.error(error)
      toast({
        title: "Error",
        description: "No se pudieron cargar los usuarios",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const fetchRoles = async () => {
    try {
      const response = await fetch('/api/roles')
      if (!response.ok) throw new Error('Failed to fetch roles')

      const data: PaginatedResponse<Role> = await response.json()
      setRoles(data.data)
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudieron cargar los roles",
        variant: "destructive",
      })
    }
  }

  // Load data on component mount and when filters change
  useEffect(() => {
    fetchUsers()
  }, [currentPage, searchTerm, filterStatus])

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
      setSubmitting(true)

      if (selectedUser) {
        // Update existing user
        const response = await fetch(`/api/users/${selectedUser.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(data),
        })

        if (!response.ok) throw new Error('Failed to update user')

        toast({
          title: "Usuario actualizado",
          description: "Los datos del usuario han sido actualizados exitosamente.",
        })
      } else {
        // Create new user
        const response = await fetch('/api/users', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(data),
        })

        if (!response.ok) throw new Error('Failed to create user')

        toast({
          title: "Usuario creado",
          description: "El nuevo usuario ha sido creado exitosamente.",
        })
      }

      // Refresh users list
      await fetchUsers()
      setIsDialogOpen(false)
      setSelectedUser(null)
      form.reset()
    } catch (error) {
      toast({
        title: "Error",
        description: selectedUser
          ? "No se pudo actualizar el usuario"
          : "No se pudo crear el usuario",
        variant: "destructive",
      })
    } finally {
      setSubmitting(false)
    }
  }

  const handleEdit = (user: User) => {
    if (user.roleId)
      user.roleId = user.roleId.toString()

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
      churchId: user.churchId || undefined,
    })
    setIsDialogOpen(true)
  }

  useEffect(() => {
    console.log("Errores del formulario:", form.formState.errors);
  }, [form.formState.errors]);


  const handleDelete = async (userId: number | string) => {
    try {
      const response = await fetch(`/api/users/${userId}`, {
        method: 'DELETE',
      })

      if (!response.ok) throw new Error('Failed to delete user')

      toast({
        title: "Usuario eliminado",
        description: "El usuario ha sido eliminado del sistema.",
        variant: "destructive",
      })

      // Refresh users list
      await fetchUsers()
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo eliminar el usuario",
        variant: "destructive",
      })
    }
  }

  // Client-side filtering for role (server handles search and status)
  const filteredUsers = users.filter((user) => {
    return filterRole === "all" || user.roleId.toString() === filterRole
  })

  const getRoleInfo = (roleId: string) => {
    return roles.find((role) => role.id === parseInt(roleId))
  }

  const getStatusLabel = (status: string) => {
    const statuses: Record<string, string> = {
      activo: "Activo",
      inactivo: "Inactivo",
      pendiente: "Pendiente",
    }
    return statuses[status] || status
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
      setSubmitting(true)
      const response = await fetch(`/api/users/${selectedUser.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })

      if (!response.ok) throw new Error('Failed to update password')

      toast({
        title: "Contraseña actualizado",
        description: "La contraseña del usuario han sido actualizados exitosamente.",
      })

      setIsDialogPasswordOpen(false)
      setSelectedUser(null)
      formPassword.reset({
        password: "",
        confirmPassword: "",
      })
    } catch (e) {
      toast({
        title: "Error",
        description: "No se pudo actualizar la contraseña",
        variant: "destructive",
      })
    } finally {
      setSubmitting(false)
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
      churchId: undefined,
    })
  }

  const {setBreadcrumbs} = useBreadcrumbs()
  useEffect(() => {
    setBreadcrumbs([{
      label: "Usuarios",
    }])
  }, []);

  const {user} = useAuth()

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Usuarios</h1>
          <p className="text-muted-foreground">Gestión de usuarios con roles personalizables</p>
        </div>
      </div>

      {/* Estadísticas */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Usuarios</CardTitle>
            <User className="h-4 w-4 text-muted-foreground"/>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalUsers}</div>
            <p className="text-xs text-muted-foreground">Total de usuarios registrados</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Roles del Sistema</CardTitle>
            <Crown className="h-4 w-4 text-muted-foreground"/>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{roles.filter((role) => role.systemRole).length}</div>
            <p className="text-xs text-muted-foreground">Roles predefinidos</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Roles Personalizados</CardTitle>
            <Settings className="h-4 w-4 text-muted-foreground"/>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{roles.filter((role) => !role.systemRole).length}</div>
            <p className="text-xs text-muted-foreground">Creados por la organización</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Usuarios Activos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{users.filter((user) => user.status === "activo").length}</div>
            <p className="text-xs text-muted-foreground">
              {totalUsers > 0 ? Math.round((users.filter((user) => user.status === "activo").length / totalUsers) * 100) : 0}%
              del
              total
            </p>
          </CardContent>
        </Card>
      </div>

      {/* DataTable with integrated filters and actions */}
      <DataTable
        columns={columns}
        data={filteredUsers}
        searchKey="firstName"
        searchPlaceholder="Buscar usuarios..."
        filters={filters}
        loading={loading}
        onEdit={canEdit ? handleEdit : undefined}
        onDelete={canDelete ? handleDelete : undefined}
        onRefresh={fetchUsers}
        pagination={{
          page: currentPage,
          pageSize: pageSize,
          total: totalUsers,
          onPageChange: setCurrentPage,
          onPageSizeChange: (pageSize) => {
            setPageSize(pageSize)
          }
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
                  Nuevo Usuario
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>{selectedUser ? "Editar Usuario" : "Crear Nuevo Usuario"}</DialogTitle>
                  <DialogDescription>
                    {selectedUser
                      ? "Actualiza los datos del usuario seleccionado."
                      : "Ingresa los datos del nuevo usuario del sistema."}
                  </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(handleSubmit)}>
                    <div className="grid gap-4 py-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="firstName">Nombre</Label>
                          <Input
                            id="firstName"
                            placeholder="Juan"
                            {...form.register("firstName")}
                            className={form.formState.errors.firstName ? "border-red-500" : ""}
                          />
                          {form.formState.errors.firstName && (
                            <p className="text-sm text-red-500">{form.formState.errors.firstName.message}</p>
                          )}
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="lastName">Apellido</Label>
                          <Input
                            id="lastName"
                            placeholder="Pérez"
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
                          <Label htmlFor="email">Correo electrónico</Label>
                          <Input
                            id="email"
                            type="email"
                            placeholder="juan@iglesia.com"
                            {...form.register("email")}
                            className={form.formState.errors.email ? "border-red-500" : ""}
                          />
                          {form.formState.errors.email && (
                            <p className="text-sm text-red-500">{form.formState.errors.email.message}</p>
                          )}
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="phone">Teléfono</Label>
                          <Input
                            id="phone"
                            type="tel"
                            placeholder="+1 234 567 8900"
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
                          <Label htmlFor="roleId">Rol</Label>
                          { /* @ts-ignore */}
                          <Select value={form.watch("roleId")}
                                  onValueChange={(value) => form.setValue("roleId", value)}>
                            <SelectTrigger className={form.formState.errors.roleId ? "border-red-500" : ""}>
                              <SelectValue placeholder="Seleccionar rol"/>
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
                          <Label htmlFor="status">Estado</Label>
                          <Select
                            value={form.watch("status")}
                            onValueChange={(value) => form.setValue("status", value as any)}
                          >
                            <SelectTrigger className={form.formState.errors.status ? "border-red-500" : ""}>
                              <SelectValue placeholder="Seleccionar estado"/>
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
                          <Label htmlFor="password">Contraseña</Label>
                          <div className='relative'>
                            <Input autoComplete="current-password" id="password" type={isVisible ? 'text' : 'password'}
                                   placeholder='Contraseña' className='pe-9' {...form.register("password")}/>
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
                        <ColorSelectField control={form.control} name="color" label="Color" onColorChange={(color) => {
                        }}/>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="notes">Notas adicionales</Label>
                        <Textarea
                          id="notes"
                          placeholder="Información adicional sobre el usuario..."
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
                                Usuario Global
                              </p>
                              <p className="text-muted-foreground text-sm">
                                Los usuario globales son aquellos que tienen acceso a ver todas las iglesias
                              </p>
                            </div>
                          </Label>
                        </div>
                      )}
                      <div>
                        <ChurchField form={form} name="churchId" label="Iglesia"/>
                      </div>
                    </div>
                    <DialogFooter>
                      {selectedUser && (
                        <Button variant="outline" type="button" onClick={() => {
                          setIsDialogOpen(false)
                          setIsDialogPasswordOpen(true)
                        }}>Cambiar contraseña</Button>
                      )}
                      <Button type="submit" disabled={form.formState.isSubmitting}>
                        {form.formState.isSubmitting
                          ? "Guardando..."
                          : selectedUser
                            ? "Actualizar Usuario"
                            : "Crear Usuario"}
                      </Button>
                    </DialogFooter>
                  </form>
                </Form>

              </DialogContent>
            </Dialog>

            <Dialog open={isDialogPasswordOpen} onOpenChange={setIsDialogPasswordOpen}>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Actualiza contraseña</DialogTitle>
                </DialogHeader>
                <Form {...formPassword}>
                  <form onSubmit={formPassword.handleSubmit(onSubmitPassword)} className="space-y-6">
                    <div className="space-y-2">
                      <PasswordField control={formPassword.control} name="password" label="Contraseña"
                                     autoComplete="new-password"/>

                    </div>
                    <div className="space-y-2">
                      <PasswordField control={formPassword.control} name="confirmPassword" label="Consfirmar contraseña"
                                     autoComplete="new-password"/>
                    </div>
                    <DialogFooter>
                      <Button type="submit" disabled={formPassword.formState.isSubmitting}>
                        {formPassword.formState.isSubmitting
                          ? "Guardando..."
                          : "Cambiar contraseña"}
                      </Button>
                    </DialogFooter>
                  </form>

                </Form>
              </DialogContent>
            </Dialog>
          </PermissionGuard>
        }
        enableSelection={false}
        enableSorting={true}
        showConfirmOnDelete={true}
        emptyMessage="No se encontraron usuarios."
      />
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
