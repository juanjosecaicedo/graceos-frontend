"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Slider } from "@/components/ui/slider"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Shield, Users, Edit, Trash2, Key, Copy, Crown, Settings, AlertTriangle } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { customRoleSchema, type CustomRoleFormData } from "@/lib/validations"

// Roles del sistema (no se pueden eliminar)
const systemRoles = [
  {
    id: "admin",
    name: "Administrador",
    description: "Acceso completo a todas las funcionalidades del sistema",
    users: 2,
    permissions: ["*"], // Todos los permisos
    color: "#ef4444",
    isSystemRole: true,
    priority: 10,
    canBeDeleted: false,
  },
  {
    id: "pastor",
    name: "Pastor",
    description: "Acceso a gestión pastoral y administrativa",
    users: 3,
    permissions: [
      "dashboard.read",
      "members.read",
      "members.write",
      "events.read",
      "events.write",
      "posts.read",
      "posts.write",
      "conferences.read",
      "conferences.write",
      "spiritual-tracking.read",
      "spiritual-tracking.write",
    ],
    color: "#3b82f6",
    isSystemRole: true,
    priority: 9,
    canBeDeleted: false,
  },
]

// Roles personalizados (pueden ser editados/eliminados)
const customRoles = [
  {
    id: "worship-leader",
    name: "Líder de Alabanza",
    description: "Gestión de equipos de alabanza y eventos musicales",
    users: 5,
    permissions: ["dashboard.read", "events.read", "events.write", "teams.read", "teams.write", "members.read"],
    color: "#10b981",
    isSystemRole: false,
    priority: 7,
    canBeDeleted: true,
    maxUsers: 10,
  },
  {
    id: "youth-leader",
    name: "Líder de Jóvenes",
    description: "Coordinación de actividades juveniles",
    users: 3,
    permissions: ["dashboard.read", "events.read", "events.write", "members.read", "posts.read", "posts.write"],
    color: "#f59e0b",
    isSystemRole: false,
    priority: 6,
    canBeDeleted: true,
    maxUsers: 5,
  },
  {
    id: "treasurer",
    name: "Tesorero",
    description: "Gestión financiera de la iglesia",
    users: 1,
    permissions: ["dashboard.read", "finances.read", "finances.write", "events.read"],
    color: "#8b5cf6",
    isSystemRole: false,
    priority: 8,
    canBeDeleted: true,
    maxUsers: 2,
  },
]

const allRoles = [...systemRoles, ...customRoles]

const availablePermissions = [
  { id: "dashboard.read", name: "Ver Dashboard", category: "Dashboard" },
  { id: "users.read", name: "Ver Usuarios", category: "Usuarios" },
  { id: "users.write", name: "Gestionar Usuarios", category: "Usuarios" },
  { id: "members.read", name: "Ver Miembros", category: "Miembros" },
  { id: "members.write", name: "Gestionar Miembros", category: "Miembros" },
  { id: "teams.read", name: "Ver Equipos", category: "Equipos" },
  { id: "teams.write", name: "Gestionar Equipos", category: "Equipos" },
  { id: "events.read", name: "Ver Eventos", category: "Eventos" },
  { id: "events.write", name: "Gestionar Eventos", category: "Eventos" },
  { id: "finances.read", name: "Ver Finanzas", category: "Finanzas" },
  { id: "finances.write", name: "Gestionar Finanzas", category: "Finanzas" },
  { id: "news.read", name: "Ver Noticias", category: "Contenido" },
  { id: "news.write", name: "Gestionar Noticias", category: "Contenido" },
  { id: "posts.read", name: "Ver Publicaciones", category: "Contenido" },
  { id: "posts.write", name: "Gestionar Publicaciones", category: "Contenido" },
  { id: "conferences.read", name: "Ver Conferencias", category: "Contenido" },
  { id: "conferences.write", name: "Gestionar Conferencias", category: "Contenido" },
  { id: "library.read", name: "Ver Biblioteca", category: "Contenido" },
  { id: "library.write", name: "Gestionar Biblioteca", category: "Contenido" },
  { id: "spiritual-tracking.read", name: "Ver Seguimiento", category: "Pastoral" },
  { id: "spiritual-tracking.write", name: "Gestionar Seguimiento", category: "Pastoral" },
  { id: "volunteering.read", name: "Ver Voluntariado", category: "Pastoral" },
  { id: "volunteering.write", name: "Gestionar Voluntariado", category: "Pastoral" },
  { id: "roles.read", name: "Ver Roles", category: "Administración" },
  { id: "roles.write", name: "Gestionar Roles", category: "Administración" },
  { id: "settings.read", name: "Ver Configuración", category: "Administración" },
  { id: "settings.write", name: "Gestionar Configuración", category: "Administración" },
]

const roleColors = [
  { value: "#ef4444", label: "Rojo" },
  { value: "#f97316", label: "Naranja" },
  { value: "#f59e0b", label: "Amarillo" },
  { value: "#10b981", label: "Verde" },
  { value: "#06b6d4", label: "Cian" },
  { value: "#3b82f6", label: "Azul" },
  { value: "#8b5cf6", label: "Púrpura" },
  { value: "#ec4899", label: "Rosa" },
  { value: "#6b7280", label: "Gris" },
]

export default function RolesPage() {
  const [isRoleDialogOpen, setIsRoleDialogOpen] = useState(false)
  const [selectedRole, setSelectedRole] = useState<any>(null)
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([])
  const [selectedColor, setSelectedColor] = useState("#3b82f6")
  const [priority, setPriority] = useState([5])
  const { toast } = useToast()

  const form = useForm<CustomRoleFormData>({
    resolver: zodResolver(customRoleSchema),
    defaultValues: {
      name: "",
      description: "",
      color: "#3b82f6",
      permissions: [],
      isSystemRole: false,
      priority: 5,
      canBeDeleted: true,
      maxUsers: undefined,
    },
  })

  const onSubmit = async (data: CustomRoleFormData) => {
    try {
      // Simular envío
      await new Promise((resolve) => setTimeout(resolve, 1000))

      toast({
        title: selectedRole ? "Rol actualizado" : "Rol creado",
        description: selectedRole
          ? "El rol personalizado ha sido actualizado exitosamente."
          : "El nuevo rol personalizado ha sido creado exitosamente.",
      })

      form.reset()
      setSelectedPermissions([])
      setSelectedColor("#3b82f6")
      setPriority([5])
      setIsRoleDialogOpen(false)
      setSelectedRole(null)
    } catch (error) {
      toast({
        title: "Error",
        description: "Hubo un problema al guardar el rol.",
        variant: "destructive",
      })
    }
  }

  const handleEditRole = (role: any) => {
    if (role.isSystemRole) {
      toast({
        title: "Acción no permitida",
        description: "Los roles del sistema no pueden ser editados.",
        variant: "destructive",
      })
      return
    }

    setSelectedRole(role)
    setSelectedPermissions(role.permissions)
    setSelectedColor(role.color)
    setPriority([role.priority])
    form.reset({
      name: role.name,
      description: role.description,
      color: role.color,
      permissions: role.permissions,
      isSystemRole: role.isSystemRole,
      priority: role.priority,
      canBeDeleted: role.canBeDeleted,
      maxUsers: role.maxUsers,
    })
    setIsRoleDialogOpen(true)
  }

  const handleDeleteRole = (roleId: string) => {
    const role = allRoles.find((r) => r.id === roleId)
    if (role?.isSystemRole) {
      toast({
        title: "Acción no permitida",
        description: "Los roles del sistema no pueden ser eliminados.",
        variant: "destructive",
      })
      return
    }

    toast({
      title: "Rol eliminado",
      description: "El rol personalizado ha sido eliminado exitosamente.",
    })
  }

  const handleDuplicateRole = (role: any) => {
    setSelectedRole(null)
    setSelectedPermissions(role.permissions)
    setSelectedColor(role.color)
    setPriority([role.priority])
    form.reset({
      name: `${role.name} (Copia)`,
      description: role.description,
      color: role.color,
      permissions: role.permissions,
      isSystemRole: false,
      priority: role.priority,
      canBeDeleted: true,
      maxUsers: role.maxUsers,
    })
    setIsRoleDialogOpen(true)
  }

  const handlePermissionToggle = (permissionId: string) => {
    const newPermissions = selectedPermissions.includes(permissionId)
      ? selectedPermissions.filter((p) => p !== permissionId)
      : [...selectedPermissions, permissionId]

    setSelectedPermissions(newPermissions)
    form.setValue("permissions", newPermissions)
  }

  const handleNewRole = () => {
    setSelectedRole(null)
    setSelectedPermissions([])
    setSelectedColor("#3b82f6")
    setPriority([5])
    form.reset({
      name: "",
      description: "",
      color: "#3b82f6",
      permissions: [],
      isSystemRole: false,
      priority: 5,
      canBeDeleted: true,
      maxUsers: undefined,
    })
    setIsRoleDialogOpen(true)
  }

  const groupedPermissions = availablePermissions.reduce(
    (acc, permission) => {
      if (!acc[permission.category]) {
        acc[permission.category] = []
      }
      acc[permission.category].push(permission)
      return acc
    },
    {} as Record<string, typeof availablePermissions>,
  )

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Roles y Permisos</h1>
          <p className="text-muted-foreground">Sistema de roles personalizable con permisos granulares</p>
        </div>
        <Dialog open={isRoleDialogOpen} onOpenChange={setIsRoleDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={handleNewRole}>
              <Plus className="mr-2 h-4 w-4" />
              Crear Rol Personalizado
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{selectedRole ? "Editar Rol Personalizado" : "Crear Nuevo Rol"}</DialogTitle>
              <DialogDescription>
                {selectedRole
                  ? "Actualiza la configuración del rol personalizado."
                  : "Crea un nuevo rol con permisos específicos para tu organización."}
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nombre del rol</FormLabel>
                        <FormControl>
                          <Input placeholder="Ej: Líder de Alabanza" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="color"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Color del rol</FormLabel>
                        <Select
                          value={field.value}
                          onValueChange={(value) => {
                            field.onChange(value)
                            setSelectedColor(value)
                          }}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Seleccionar color" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {roleColors.map((color) => (
                              <SelectItem key={color.value} value={color.value}>
                                <div className="flex items-center space-x-2">
                                  <div className="w-4 h-4 rounded-full" style={{ backgroundColor: color.value }} />
                                  <span>{color.label}</span>
                                </div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Descripción</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Describe las responsabilidades y alcance de este rol..."
                          rows={3}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="priority"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Prioridad del rol (1-10)</FormLabel>
                        <FormControl>
                          <div className="px-3">
                            <Slider
                              min={1}
                              max={10}
                              step={1}
                              value={priority}
                              onValueChange={(value) => {
                                setPriority(value)
                                field.onChange(value[0])
                              }}
                              className="w-full"
                            />
                            <div className="flex justify-between text-xs text-muted-foreground mt-1">
                              <span>Baja</span>
                              <span className="font-medium">{priority[0]}</span>
                              <span>Alta</span>
                            </div>
                          </div>
                        </FormControl>
                        <FormDescription>La prioridad determina la jerarquía del rol en el sistema</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="maxUsers"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Límite de usuarios (opcional)</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            placeholder="Sin límite"
                            {...field}
                            value={field.value || ""}
                            onChange={(e) =>
                              field.onChange(e.target.value ? Number.parseInt(e.target.value) : undefined)
                            }
                          />
                        </FormControl>
                        <FormDescription>Máximo número de usuarios que pueden tener este rol</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="permissions"
                  render={() => (
                    <FormItem>
                      <FormLabel>Permisos del rol</FormLabel>
                      <div className="border rounded-lg p-4 max-h-80 overflow-y-auto">
                        {Object.entries(groupedPermissions).map(([category, permissions]) => (
                          <div key={category} className="mb-4">
                            <h4 className="font-medium text-sm mb-2 text-muted-foreground">{category}</h4>
                            <div className="grid grid-cols-2 gap-2">
                              {permissions.map((permission) => (
                                <div key={permission.id} className="flex items-center space-x-2">
                                  <Switch
                                    id={permission.id}
                                    checked={selectedPermissions.includes(permission.id)}
                                    onCheckedChange={() => handlePermissionToggle(permission.id)}
                                  />
                                  <Label htmlFor={permission.id} className="text-sm">
                                    {permission.name}
                                  </Label>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                      <FormDescription>Selecciona los permisos específicos que tendrá este rol</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <DialogFooter>
                  <Button type="submit" disabled={form.formState.isSubmitting}>
                    {form.formState.isSubmitting ? "Guardando..." : selectedRole ? "Actualizar Rol" : "Crear Rol"}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Estadísticas */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Roles</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{allRoles.length}</div>
            <p className="text-xs text-muted-foreground">
              {systemRoles.length} del sistema, {customRoles.length} personalizados
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Usuarios Asignados</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{allRoles.reduce((sum, role) => sum + role.users, 0)}</div>
            <p className="text-xs text-muted-foreground">Total usuarios con roles</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Permisos Disponibles</CardTitle>
            <Key className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{availablePermissions.length}</div>
            <p className="text-xs text-muted-foreground">Permisos granulares</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Roles Personalizados</CardTitle>
            <Settings className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{customRoles.length}</div>
            <p className="text-xs text-muted-foreground">Creados por la organización</p>
          </CardContent>
        </Card>
      </div>

      {/* Roles del Sistema */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Crown className="h-5 w-5" />
            <span>Roles del Sistema</span>
          </CardTitle>
          <CardDescription>Roles predefinidos que no pueden ser modificados ni eliminados</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            {systemRoles.map((role) => (
              <Card key={role.id} className="border-2">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 rounded-lg text-white" style={{ backgroundColor: role.color }}>
                        <Shield className="h-5 w-5" />
                      </div>
                      <div>
                        <CardTitle className="text-lg flex items-center space-x-2">
                          <span>{role.name}</span>
                          <Badge variant="outline" className="text-xs">
                            Sistema
                          </Badge>
                        </CardTitle>
                        <CardDescription>{role.description}</CardDescription>
                      </div>
                    </div>
                    <div className="flex space-x-1">
                      <Button variant="ghost" size="sm" onClick={() => handleDuplicateRole(role)}>
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Usuarios asignados:</span>
                      <span className="font-medium">{role.users}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Prioridad:</span>
                      <Badge variant="default">{role.priority}/10</Badge>
                    </div>
                    <div>
                      <span className="text-sm text-muted-foreground mb-2 block">Permisos:</span>
                      <div className="flex flex-wrap gap-1">
                        {role.permissions.includes("*") ? (
                          <Badge variant="default" className="text-xs">
                            Todos los permisos
                          </Badge>
                        ) : (
                          role.permissions.slice(0, 3).map((permission) => {
                            const permissionData = availablePermissions.find((p) => p.id === permission)
                            return (
                              <Badge key={permission} variant="secondary" className="text-xs">
                                {permissionData?.name || permission}
                              </Badge>
                            )
                          })
                        )}
                        {role.permissions.length > 3 && !role.permissions.includes("*") && (
                          <Badge variant="outline" className="text-xs">
                            +{role.permissions.length - 3} más
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Roles Personalizados */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Settings className="h-5 w-5" />
            <span>Roles Personalizados</span>
          </CardTitle>
          <CardDescription>Roles creados específicamente para tu organización</CardDescription>
        </CardHeader>
        <CardContent>
          {customRoles.length === 0 ? (
            <div className="text-center py-8">
              <Settings className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">No hay roles personalizados</h3>
              <p className="text-muted-foreground mb-4">Crea roles específicos para las necesidades de tu iglesia</p>
              <Button onClick={handleNewRole}>
                <Plus className="mr-2 h-4 w-4" />
                Crear Primer Rol
              </Button>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {customRoles.map((role) => (
                <Card key={role.id} className="border-2 border-dashed">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="p-2 rounded-lg text-white" style={{ backgroundColor: role.color }}>
                          <Shield className="h-5 w-5" />
                        </div>
                        <div>
                          <CardTitle className="text-lg flex items-center space-x-2">
                            <span>{role.name}</span>
                            <Badge variant="secondary" className="text-xs">
                              Personalizado
                            </Badge>
                          </CardTitle>
                          <CardDescription>{role.description}</CardDescription>
                        </div>
                      </div>
                      <div className="flex space-x-1">
                        <Button variant="ghost" size="sm" onClick={() => handleDuplicateRole(role)}>
                          <Copy className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => handleEditRole(role)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="sm">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle className="flex items-center space-x-2">
                                <AlertTriangle className="h-5 w-5 text-destructive" />
                                <span>¿Eliminar rol personalizado?</span>
                              </AlertDialogTitle>
                              <AlertDialogDescription>
                                Esta acción eliminará permanentemente el rol "{role.name}" y reasignará a los{" "}
                                {role.users} usuarios a un rol por defecto. Esta acción no se puede deshacer.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancelar</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => handleDeleteRole(role.id)}
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                              >
                                Eliminar Rol
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Usuarios asignados:</span>
                        <span className="font-medium">
                          {role.users}
                          {role.maxUsers && ` / ${role.maxUsers}`}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Prioridad:</span>
                        <Badge variant="outline">{role.priority}/10</Badge>
                      </div>
                      <div>
                        <span className="text-sm text-muted-foreground mb-2 block">Permisos:</span>
                        <div className="flex flex-wrap gap-1">
                          {role.permissions.slice(0, 3).map((permission) => {
                            const permissionData = availablePermissions.find((p) => p.id === permission)
                            return (
                              <Badge key={permission} variant="secondary" className="text-xs">
                                {permissionData?.name || permission}
                              </Badge>
                            )
                          })}
                          {role.permissions.length > 3 && (
                            <Badge variant="outline" className="text-xs">
                              +{role.permissions.length - 3} más
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Matriz de permisos */}
      <Card>
        <CardHeader>
          <CardTitle>Matriz de Permisos</CardTitle>
          <CardDescription>Vista general de permisos por rol</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Permiso</TableHead>
                  {allRoles.map((role) => (
                    <TableHead key={role.id} className="text-center min-w-[120px]">
                      <div className="flex items-center justify-center space-x-1">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: role.color }} />
                        <span className="text-xs">{role.name}</span>
                      </div>
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {Object.entries(groupedPermissions).map(([category, permissions]) => (
                  <>
                    <TableRow key={category} className="bg-muted/50">
                      <TableCell colSpan={allRoles.length + 1} className="font-medium text-sm">
                        {category}
                      </TableCell>
                    </TableRow>
                    {permissions.map((permission) => (
                      <TableRow key={permission.id}>
                        <TableCell className="font-medium">
                          <div>
                            <div className="text-sm">{permission.name}</div>
                            <div className="text-xs text-muted-foreground">{permission.id}</div>
                          </div>
                        </TableCell>
                        {allRoles.map((role) => (
                          <TableCell key={role.id} className="text-center">
                            {role.permissions.includes("*") || role.permissions.includes(permission.id) ? (
                              <Badge variant="default" className="text-xs">
                                ✓
                              </Badge>
                            ) : (
                              <Badge variant="outline" className="text-xs">
                                ✗
                              </Badge>
                            )}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
