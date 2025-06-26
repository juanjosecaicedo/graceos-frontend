"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"
import { Plus, Search, Mail, Phone, MapPin, Calendar, Edit, Trash2, User, Crown, Settings } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { ProtectedRoute } from "@/components/auth/protected-route"
import { PermissionGuard } from "@/components/auth/permission-guard"

// Importar validación con Zod
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { userSchema, type UserFormData } from "@/lib/validations"

// Roles disponibles (combinando sistema y personalizados)
const availableRoles = [
  { id: "admin", name: "Administrador", color: "#ef4444", isSystemRole: true },
  { id: "pastor", name: "Pastor", color: "#3b82f6", isSystemRole: true },
  { id: "worship-leader", name: "Líder de Alabanza", color: "#10b981", isSystemRole: false },
  { id: "youth-leader", name: "Líder de Jóvenes", color: "#f59e0b", isSystemRole: false },
  { id: "treasurer", name: "Tesorero", color: "#8b5cf6", isSystemRole: false },
  { id: "member", name: "Miembro", color: "#6b7280", isSystemRole: true },
  { id: "visitor", name: "Visitante", color: "#9ca3af", isSystemRole: true },
]

const usersData = [
  {
    id: 1,
    firstName: "Juan",
    lastName: "Pérez",
    email: "juan@iglesia.com",
    phone: "+1 234 567 8900",
    roleId: "pastor",
    status: "active",
    joinDate: "2023-01-15",
    address: "Calle 123, Ciudad",
    birthDate: "1980-05-15",
    gender: "masculino",
    additionalPermissions: ["users.write"],
    avatar: "/placeholder.svg?height=40&width=40",
  },
  {
    id: 2,
    firstName: "María",
    lastName: "García",
    email: "maria@iglesia.com",
    phone: "+1 234 567 8901",
    roleId: "worship-leader",
    status: "active",
    joinDate: "2023-03-20",
    address: "Avenida 456, Ciudad",
    birthDate: "1985-08-22",
    gender: "femenino",
    additionalPermissions: [],
    avatar: "/placeholder.svg?height=40&width=40",
  },
  {
    id: 3,
    firstName: "Carlos",
    lastName: "López",
    email: "carlos@iglesia.com",
    phone: "+1 234 567 8902",
    roleId: "member",
    status: "active",
    joinDate: "2022-11-10",
    address: "Plaza 789, Ciudad",
    birthDate: "1990-12-03",
    gender: "masculino",
    additionalPermissions: [],
    avatar: "/placeholder.svg?height=40&width=40",
  },
  {
    id: 4,
    firstName: "Ana",
    lastName: "Rodríguez",
    email: "ana@iglesia.com",
    phone: "+1 234 567 8903",
    roleId: "visitor",
    status: "pending",
    joinDate: "2024-01-05",
    address: "Barrio 321, Ciudad",
    birthDate: "1995-03-18",
    gender: "femenino",
    additionalPermissions: [],
    avatar: "/placeholder.svg?height=40&width=40",
  },
]

const availablePermissions = [
  { id: "users.read", label: "Ver usuarios" },
  { id: "users.write", label: "Gestionar usuarios" },
  { id: "members.read", label: "Ver miembros" },
  { id: "members.write", label: "Gestionar miembros" },
  { id: "events.read", label: "Ver eventos" },
  { id: "events.write", label: "Gestionar eventos" },
  { id: "finances.read", label: "Ver finanzas" },
  { id: "finances.write", label: "Gestionar finanzas" },
  { id: "settings.read", label: "Ver configuración" },
  { id: "settings.write", label: "Gestionar configuración" },
]

function UsersPageContent() {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedUser, setSelectedUser] = useState<any>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterRole, setFilterRole] = useState("all")
  const [filterStatus, setFilterStatus] = useState("all")
  const { toast } = useToast()

  // Configurar react-hook-form con Zod
  const form = useForm<UserFormData>({
    resolver: zodResolver(userSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      roleId: "visitor",
      status: "pending",
      additionalPermissions: [],
      joinDate: new Date().toISOString().split("T")[0],
      address: "",
      birthDate: "",
      gender: "masculino",
      notes: "",
    },
  })

  // Función para manejar el envío del formulario
  const handleSubmit = (data: UserFormData) => {
    console.log("User data:", data)
    toast({
      title: selectedUser ? "Usuario actualizado" : "Usuario creado",
      description: selectedUser
        ? "Los datos del usuario han sido actualizados exitosamente."
        : "El nuevo usuario ha sido creado exitosamente.",
    })
    setIsDialogOpen(false)
    setSelectedUser(null)
    form.reset()
  }

  const handleEdit = (user: any) => {
    setSelectedUser(user)
    form.reset({
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      phone: user.phone,
      roleId: user.roleId,
      status: user.status,
      additionalPermissions: user.additionalPermissions,
      joinDate: user.joinDate,
      address: user.address,
      birthDate: user.birthDate,
      gender: user.gender,
      notes: "",
    })
    setIsDialogOpen(true)
  }

  const handleDelete = (userId: number) => {
    toast({
      title: "Usuario eliminado",
      description: "El usuario ha sido eliminado del sistema.",
      variant: "destructive",
    })
  }

  const filteredUsers = usersData.filter((user) => {
    const matchesSearch =
      user.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesRole = filterRole === "all" || user.roleId === filterRole
    const matchesStatus = filterStatus === "all" || user.status === filterStatus
    return matchesSearch && matchesRole && matchesStatus
  })

  const getRoleInfo = (roleId: string) => {
    return availableRoles.find((role) => role.id === roleId) || availableRoles.find((role) => role.id === "visitor")
  }

  const getStatusLabel = (status: string) => {
    const statuses: Record<string, string> = {
      active: "Activo",
      inactive: "Inactivo",
      pending: "Pendiente",
    }
    return statuses[status] || status
  }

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
            <User className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{usersData.length}</div>
            <p className="text-xs text-muted-foreground">+2 nuevos este mes</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Roles del Sistema</CardTitle>
            <Crown className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{availableRoles.filter((role) => role.isSystemRole).length}</div>
            <p className="text-xs text-muted-foreground">Roles predefinidos</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Roles Personalizados</CardTitle>
            <Settings className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{availableRoles.filter((role) => !role.isSystemRole).length}</div>
            <p className="text-xs text-muted-foreground">Creados por la organización</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Usuarios Activos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{usersData.filter((user) => user.status === "active").length}</div>
            <p className="text-xs text-muted-foreground">
              {Math.round((usersData.filter((user) => user.status === "active").length / usersData.length) * 100)}% del
              total
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filtros y búsqueda */}
      <div className="flex justify-between items-center">
        <div className="flex gap-2">
          <div className="relative">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar usuarios..."
              className="pl-8 w-[300px]"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Select value={filterRole} onValueChange={setFilterRole}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filtrar por rol" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los roles</SelectItem>
              {availableRoles.map((role) => (
                <SelectItem key={role.id} value={role.id}>
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: role.color }} />
                    <span>{role.name}</span>
                    {role.isSystemRole && (
                      <Badge variant="outline" className="text-xs">
                        Sistema
                      </Badge>
                    )}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="Filtrar por estado" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los estados</SelectItem>
              <SelectItem value="active">Activo</SelectItem>
              <SelectItem value="inactive">Inactivo</SelectItem>
              <SelectItem value="pending">Pendiente</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <PermissionGuard permissions={["users.write"]}>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button
                onClick={() => {
                  setSelectedUser(null)
                  form.reset()
                }}
              >
                <Plus className="mr-2 h-4 w-4" />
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
                  <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="roleId">Rol</Label>
                      <Select value={form.watch("roleId")} onValueChange={(value) => form.setValue("roleId", value)}>
                        <SelectTrigger className={form.formState.errors.roleId ? "border-red-500" : ""}>
                          <SelectValue placeholder="Seleccionar rol" />
                        </SelectTrigger>
                        <SelectContent>
                          {availableRoles.map((role) => (
                            <SelectItem key={role.id} value={role.id}>
                              <div className="flex items-center space-x-2">
                                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: role.color }} />
                                <span>{role.name}</span>
                                {role.isSystemRole ? <Crown className="h-3 w-3" /> : <Settings className="h-3 w-3" />}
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
                          <SelectValue placeholder="Seleccionar estado" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pending">Pendiente</SelectItem>
                          <SelectItem value="active">Activo</SelectItem>
                          <SelectItem value="inactive">Inactivo</SelectItem>
                        </SelectContent>
                      </Select>
                      {form.formState.errors.status && (
                        <p className="text-sm text-red-500">{form.formState.errors.status.message}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="gender">Género</Label>
                      <Select
                        value={form.watch("gender")}
                        onValueChange={(value) => form.setValue("gender", value as any)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Seleccionar género" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="masculino">Masculino</SelectItem>
                          <SelectItem value="femenino">Femenino</SelectItem>
                          <SelectItem value="otro">Otro</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="joinDate">Fecha de ingreso</Label>
                      <Input
                        id="joinDate"
                        type="date"
                        {...form.register("joinDate")}
                        className={form.formState.errors.joinDate ? "border-red-500" : ""}
                      />
                      {form.formState.errors.joinDate && (
                        <p className="text-sm text-red-500">{form.formState.errors.joinDate.message}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="birthDate">Fecha de nacimiento</Label>
                      <Input
                        id="birthDate"
                        type="date"
                        {...form.register("birthDate")}
                        className={form.formState.errors.birthDate ? "border-red-500" : ""}
                      />
                      {form.formState.errors.birthDate && (
                        <p className="text-sm text-red-500">{form.formState.errors.birthDate.message}</p>
                      )}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="address">Dirección</Label>
                    <Input
                      id="address"
                      placeholder="Calle 123, Ciudad"
                      {...form.register("address")}
                      className={form.formState.errors.address ? "border-red-500" : ""}
                    />
                    {form.formState.errors.address && (
                      <p className="text-sm text-red-500">{form.formState.errors.address.message}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label>Permisos adicionales</Label>
                    <div className="grid grid-cols-2 gap-2 max-h-32 overflow-y-auto border rounded p-2">
                      {availablePermissions.map((permission) => (
                        <div key={permission.id} className="flex items-center space-x-2">
                          <Checkbox
                            id={permission.id}
                            checked={form.watch("additionalPermissions")?.includes(permission.id)}
                            onCheckedChange={(checked) => {
                              const currentPermissions = form.watch("additionalPermissions") || []
                              if (checked) {
                                form.setValue("additionalPermissions", [...currentPermissions, permission.id])
                              } else {
                                form.setValue(
                                  "additionalPermissions",
                                  currentPermissions.filter((p) => p !== permission.id),
                                )
                              }
                            }}
                          />
                          <Label htmlFor={permission.id} className="text-sm">
                            {permission.label}
                          </Label>
                        </div>
                      ))}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Permisos adicionales que se suman a los del rol asignado
                    </p>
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
                </div>
                <DialogFooter>
                  <Button type="submit" disabled={form.formState.isSubmitting}>
                    {form.formState.isSubmitting
                      ? "Guardando..."
                      : selectedUser
                        ? "Actualizar Usuario"
                        : "Crear Usuario"}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </PermissionGuard>
      </div>

      {/* Lista de usuarios */}
      <Card>
        <CardHeader>
          <CardTitle>Lista de Usuarios</CardTitle>
          <CardDescription>Todos los usuarios registrados con sus roles personalizados</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Usuario</TableHead>
                <TableHead>Contacto</TableHead>
                <TableHead>Rol</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Permisos Extra</TableHead>
                <TableHead>Fecha Ingreso</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredUsers.map((user) => {
                const roleInfo = getRoleInfo(user.roleId)
                return (
                  <TableRow key={user.id}>
                    <TableCell className="flex items-center space-x-3">
                      <Avatar>
                        <AvatarImage
                          src={user.avatar || "/placeholder.svg"}
                          alt={`${user.firstName} ${user.lastName}`}
                        />
                        <AvatarFallback>
                          {user.firstName[0]}
                          {user.lastName[0]}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-medium">
                          {user.firstName} {user.lastName}
                        </div>
                        <div className="text-sm text-muted-foreground flex items-center">
                          <MapPin className="mr-1 h-3 w-3" />
                          {user.address}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex items-center text-sm">
                          <Mail className="mr-1 h-3 w-3" />
                          {user.email}
                        </div>
                        <div className="flex items-center text-sm text-muted-foreground">
                          <Phone className="mr-1 h-3 w-3" />
                          {user.phone}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: roleInfo?.color }} />
                        <Badge
                          variant={roleInfo?.isSystemRole ? "default" : "secondary"}
                          className="flex items-center space-x-1"
                        >
                          {roleInfo?.isSystemRole ? <Crown className="h-3 w-3" /> : <Settings className="h-3 w-3" />}
                          <span>{roleInfo?.name}</span>
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          user.status === "active"
                            ? "default"
                            : user.status === "inactive"
                              ? "destructive"
                              : "secondary"
                        }
                      >
                        {getStatusLabel(user.status)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        {user.additionalPermissions.length > 0 ? (
                          <Badge variant="outline" className="text-xs">
                            +{user.additionalPermissions.length} permisos
                          </Badge>
                        ) : (
                          <span className="text-muted-foreground">Ninguno</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center text-sm">
                        <Calendar className="mr-1 h-3 w-3" />
                        {user.joinDate}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end space-x-2">
                        <PermissionGuard permissions={["users.write"]}>
                          <Button variant="ghost" size="sm" onClick={() => handleEdit(user)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => handleDelete(user.id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </PermissionGuard>
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}

export default function UsersPage() {
  return (
    <ProtectedRoute requiredPermissions={["users.read"]}>
      <UsersPageContent />
    </ProtectedRoute>
  )
}
