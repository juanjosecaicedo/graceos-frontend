"use client"

import { Fragment, useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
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
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Plus, Shield, Users, Edit, Trash2, Key, Copy, Crown, Settings, AlertTriangle } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { roleSchema } from "@/lib/validations"
import { z } from "zod"
import { ColorSelectField } from "@/components/forms/ColorSelectField";
import { cn } from "@/lib/utils";
import { usePermissions } from "@/components/auth/permission-guard";

// Types for roles and permissions
interface RolePermission {
  id: number
  permission: string
  allowed: boolean
}

interface Role {
  id: number
  name: string
  description?: string
  color: string
  permissions: RolePermission[]
  users?: number
  systemRole?: boolean
  priority?: number
  canBeDeleted?: boolean
  maxUsers?: number
}

interface Permission {
  id: string
  name: string
  category: string
}

export default function RolesPage() {
  const [isRoleDialogOpen, setIsRoleDialogOpen] = useState(false)
  const [selectedRole, setSelectedRole] = useState<any>(null)
  const [selectedColor, setSelectedColor] = useState("#3b82f6")
  const [roles, setRoles] = useState<Role[]>([])
  const [availablePermissions, setAvailablePermissions] = useState<Permission[]>([])
  const [loading, setLoading] = useState(true)
  const [loadingToggle, setLoadingToggle] = useState(false)
  const [expandedRoles, setExpandedRoles] = useState<Set<number>>(new Set())
  const { toast } = useToast()
  const { hasPermission } = usePermissions()

  const canEditRoles = hasPermission('edit_roles')
  const canDeleteRoles = hasPermission('delete_roles')
  const canCreateRoles = hasPermission('create_roles')

  // Fetch roles and permissions on component mount
  useEffect(() => {
    fetchRolesAndPermissions()
  }, [])

  const fetchRolesAndPermissions = async () => {
    try {
      setLoading(true)

      // Fetch roles with permissions
      const rolesResponse = await fetch('/api/roles')
      const rolesData = await rolesResponse.json()

      // Fetch available permissions
      const permissionsResponse = await fetch('/api/role-permissions')
      const permissionsData = await permissionsResponse.json()

      if (rolesData.data) {
        setRoles(rolesData.data)
      }

      if (permissionsData.permissions) {
        // Convert permissions to the expected format
        const formattedPermissions: Permission[] = permissionsData.permissions.map((perm: string) => ({
          id: perm,
          name: formatPermissionName(perm),
          category: getPermissionCategory(perm)
        }))
        setAvailablePermissions(formattedPermissions)
      }

    } catch (error) {
      console.error('Error fetching data:', error)
      toast({
        title: "Error",
        description: "No se pudieron cargar los datos",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  // Helper function to format permission names
  const formatPermissionName = (permission: string): string => {
    const parts = permission.split('_')
    const action = parts[0]
    const entity = parts[1]

    const actionMap: Record<string, string> = {
      'create': 'Crear',
      'view': 'Ver',
      'edit': 'Editar',
      'delete': 'Eliminar'
    }

    const entityMap: Record<string, string> = {
      'users': 'Usuarios',
      'events': 'Eventos',
      'members': 'Miembros',
      'churches': 'Iglesias',
      'finances': 'Finanzas',
      'attendance': 'Asistencia',
      'volunteers': 'Voluntarios',
      'teams': 'Equipos',
      'qr_codes': 'Códigos QR',
      'notifications': 'Notificaciones',
      'news': 'Noticias',
      'conferences': 'Conferencias',
      'library': 'Biblioteca',
      'pastoral_agenda': 'Agenda Pastoral',
      'spiritual_tracking': 'Seguimiento Espiritual',
      'inventory': 'Inventario',
      'roles': 'Roles',
      'role_permissions': 'Permisos de Roles',
      'incomes': 'Ingresos',
      'expenses': 'Gastos',
      'income_categories': 'Categorías de Gastos',
      'expense_categories': 'Categorías de Gastos',
      'courses': 'Cursos',
      'audit_logs': 'Registros de Auditoría',
      'districts': 'Distritos',
      'exports': 'Exportaciones',
      'invoices': 'Facturación',
      'files': 'Archivos',
      'folders': 'Carpetas',
      'communication': 'Plantillas de Comunicación',
      'commercial': 'Usuarios Comerciales',
    }

    return `${actionMap[action] || action} ${entityMap[entity] || entity}`
  }

  // Helper function to get permission category
  const getPermissionCategory = (permission: string): string => {
    const entity = permission.split('_')[1]

    const categoryMap: Record<string, string> = {
      'users': 'Usuarios',
      'events': 'Eventos',
      'members': 'Miembros',
      'churches': 'Iglesias',
      'finances': 'Finanzas',
      'attendance': 'Asistencia',
      'volunteers': 'Voluntarios',
      'teams': 'Equipos',
      'qr_codes': 'Códigos QR',
      'notifications': 'Notificaciones',
      'conferences': 'Conferencias',
      'library': 'Biblioteca',
      'pastoral_agenda': 'Agenda Pastoral',
      'spiritual_tracking': 'Seguimiento Espiritual',
      'inventory': 'Inventario',
      'news': 'Noticias',
      'roles': 'Administración',
      'role_permissions': 'Administración',
      'incomes': 'Ingresos',
      'expenses': 'Gastos',
      'income_categories': 'Categorías de Gastos',
      'expense_categories': 'Categorías de Gastos',
      'courses': 'Cursos',
      'audit_logs': 'Auditoría',
      'districts': 'Distritos',
      'exports': 'Exportaciones',
      'invoices': 'Facturación',
      'files': 'Archivos',
      'folders': 'Carpetas',
      'communication': 'Plantillas de Comunicación',
      'commercial': 'Usuarios Comerciales',
    }

    return categoryMap[entity] || 'General'
  }

  // Toggle permission for a role
  const togglePermission = async (roleId: number, permission: string) => {
    try {
      setLoadingToggle(true)
      const response = await fetch('/api/role-permissions/toggle', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          roleId,
          permission,
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to toggle permission')
      }

      const result = await response.json()

      // Update local state
      setRoles(prevRoles =>
        prevRoles.map(role => {
          if (role.id === roleId) {
            const existingPermIndex = role.permissions.findIndex(p => p.permission === permission)
            if (existingPermIndex >= 0) {
              // Update existing permission
              const updatedPermissions = [...role.permissions]
              updatedPermissions[existingPermIndex] = {
                ...updatedPermissions[existingPermIndex],
                allowed: result.allowed
              }
              return { ...role, permissions: updatedPermissions }
            } else {
              // Add new permission
              return {
                ...role,
                permissions: [...role.permissions, {
                  id: result.data.id,
                  permission,
                  allowed: result.allowed
                }]
              }
            }
          }
          return role
        })
      )

      toast({
        title: "Permiso actualizado",
        description: result.message,
      })

    } catch (error) {
      console.error('Error toggling permission:', error)
      toast({
        title: "Error",
        description: "No se pudo actualizar el permiso",
        variant: "destructive",
      })
    } finally {
      setLoadingToggle(false)
    }
  }

  // Toggle expanded state for role permissions
  const toggleRoleExpansion = (roleId: number) => {
    setExpandedRoles(prev => {
      const newSet = new Set(prev)
      if (newSet.has(roleId)) {
        newSet.delete(roleId)
      } else {
        newSet.add(roleId)
      }
      return newSet
    })
  }

  // Separate system and custom roles
  const systemRoles = roles.filter(role => role.systemRole)
  const customRoles = roles.filter(role => !role.systemRole)
  const allRoles = roles

  // Group permissions by category for the matrix
  const groupedPermissions = availablePermissions.reduce(
    (acc, permission) => {
      if (!acc[permission.category]) {
        acc[permission.category] = []
      }
      acc[permission.category].push(permission)
      return acc
    },
    {} as Record<string, Permission[]>
  )

  const form = useForm({
    resolver: zodResolver(roleSchema),
    defaultValues: {
      name: "",
      color: "#3b82f6",
    },
  })

  const onSubmit = async (data: z.infer<typeof roleSchema>) => {
    try {
      const endpoint = selectedRole ? `/api/roles/${selectedRole.id}` : '/api/roles'
      const method = selectedRole ? 'PUT' : 'POST'

      const response = await fetch(endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })

      if (!response.ok) {
        throw new Error('Failed to save role')
      }

      const result = await response.json()

      toast({
        title: selectedRole ? "Rol actualizado" : "Rol creado",
        description: selectedRole
          ? "El rol personalizado ha sido actualizado exitosamente."
          : "El nuevo rol personalizado ha sido creado exitosamente.",
      })

      // Refresh the roles list
      await fetchRolesAndPermissions()

      form.reset()
      setSelectedColor("#3b82f6")
      setIsRoleDialogOpen(false)
      setSelectedRole(null)
    } catch (error) {
      console.error('Error saving role:', error)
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
    setSelectedColor(role.color)
    form.reset({
      name: role.name,
      description: role.description,
      color: role.color,
    })
    setIsRoleDialogOpen(true)
  }

  const handleDeleteRole = async (roleId: number) => {
    const role = allRoles.find((r) => r.id === roleId)
    if (role?.systemRole) {
      toast({
        title: "Acción no permitida",
        description: "Los roles del sistema no pueden ser eliminados.",
        variant: "destructive",
      })
      return
    }

    try {
      const response = await fetch(`/api/roles/${roleId}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        throw new Error('Failed to delete role')
      }

      toast({
        title: "Rol eliminado",
        description: "El rol personalizado ha sido eliminado exitosamente.",
      })

      // Refresh the roles list
      await fetchRolesAndPermissions()
    } catch (error) {
      console.error('Error deleting role:', error)
      toast({
        title: "Error",
        description: "No se pudo eliminar el rol.",
        variant: "destructive",
      })
    }
  }

  const handleDuplicateRole = (role: any) => {
    setSelectedRole(null)
    setSelectedColor(role.color)
    form.reset({
      name: `${role.name} (Copia)`,
      description: role.description,
      color: role.color,
    })
    setIsRoleDialogOpen(true)
  }

  const handleNewRole = () => {
    setSelectedRole(null)
    setSelectedColor("#3b82f6")
    form.reset({
      name: "",
      description: "",
      color: "#3b82f6",
    })
    setIsRoleDialogOpen(true)
  }


  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Roles y Permisos</h1>
            <p className="text-muted-foreground">Sistema de roles personalizable con permisos granulares</p>
          </div>
        </div>
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Cargando roles y permisos...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Roles y Permisos</h1>
          <p className="text-muted-foreground">Sistema de roles personalizable con permisos granulares</p>
        </div>

        <Dialog open={isRoleDialogOpen} onOpenChange={setIsRoleDialogOpen}>
          <DialogTrigger asChild>
            {canCreateRoles ? (
              <Button onClick={handleNewRole}>
                <Plus className="mr-2 h-4 w-4" />
                Crear Rol Personalizado
              </Button>
            ) : <></>}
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

                  <ColorSelectField
                    control={form.control}
                    name="color"
                    label="Color del rol"
                    onColorChange={setSelectedColor}
                  />
                </div>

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

            <div className="text-2xl font-bold">{allRoles.reduce((sum, role) => {
              return sum + (role.users || 0)
            }, 0)}</div>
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
                    <div>
                      <span className="text-sm text-muted-foreground mb-2 block">Permisos:</span>
                      <div className="flex flex-wrap gap-1">
                        {(() => {
                          const allowedPermissions = role.permissions.filter(p => p.allowed)
                          const isExpanded = expandedRoles.has(role.id)
                          const displayPermissions = isExpanded ? allowedPermissions : allowedPermissions.slice(0, 3)

                          return (
                            <>
                              {displayPermissions.map((rolePermission) => {
                                const permissionData = availablePermissions.find((p) => p.id === rolePermission.permission)
                                return (
                                  <Badge
                                    key={rolePermission.permission}
                                    variant="secondary"
                                    className="text-xs cursor-pointer hover:bg-secondary/80"
                                    onClick={() => togglePermission(role.id, rolePermission.permission)}
                                  >
                                    {permissionData?.name || rolePermission.permission}
                                  </Badge>
                                )
                              })}
                              {allowedPermissions.length > 3 && (
                                <Badge
                                  variant="outline"
                                  className="text-xs cursor-pointer hover:bg-accent"
                                  onClick={() => toggleRoleExpansion(role.id)}
                                >
                                  {isExpanded
                                    ? 'Mostrar menos'
                                    : `+${allowedPermissions.length - 3} más`
                                  }
                                </Badge>
                              )}
                            </>
                          )
                        })()}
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
                        {canCreateRoles && (
                          <Button variant="ghost" size="sm" onClick={() => handleDuplicateRole(role)}>
                            <Copy className="h-4 w-4" />
                          </Button>
                        )}
                        {canEditRoles && (
                          <Button variant="ghost" size="sm" onClick={() => handleEditRole(role)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                        )}
                        {canDeleteRoles && (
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
                        )}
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
                      <div>
                        <span className="text-sm text-muted-foreground mb-2 block">Permisos:</span>
                        <div className="flex flex-wrap gap-1">
                          {(() => {
                            const allowedPermissions = role.permissions.filter(p => p.allowed)
                            const isExpanded = expandedRoles.has(role.id)
                            const displayPermissions = isExpanded ? allowedPermissions : allowedPermissions.slice(0, 3)

                            return (
                              <>
                                {displayPermissions.map((rolePermission) => {
                                  const permissionData = availablePermissions.find((p) => p.id === rolePermission.permission)
                                  return (
                                    <Badge
                                      key={rolePermission.permission}
                                      variant="secondary"
                                      className="text-xs cursor-pointer hover:bg-secondary/80"
                                      onClick={() => togglePermission(role.id, rolePermission.permission)}
                                    >
                                      {permissionData?.name || rolePermission.permission}
                                    </Badge>
                                  )
                                })}
                                {allowedPermissions.length > 3 && (
                                  <Badge
                                    variant="outline"
                                    className="text-xs cursor-pointer hover:bg-accent"
                                    onClick={() => toggleRoleExpansion(role.id)}
                                  >
                                    {isExpanded
                                      ? 'Mostrar menos'
                                      : `+${allowedPermissions.length - 3} más`
                                    }
                                  </Badge>
                                )}
                              </>
                            )
                          })()}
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
          <div className="border rounded-md">
            <div className="max-h-[600px] overflow-auto">
              <table className="w-full caption-bottom text-sm">
                <thead className="[&_tr]:border-b sticky top-0 bg-background z-50">
                  <tr className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                    <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground sticky left-0 z-20 bg-background border-r min-w-[250px]">
                      Permiso
                    </th>
                    {allRoles.map((role) => (
                      <th key={role.id} className="h-12 px-4 align-middle font-medium text-muted-foreground text-center min-w-[120px] bg-background">
                        <div className="flex items-center justify-center space-x-1">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: role.color }} />
                          <span className="text-xs">{role.name}</span>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="[&_tr:last-child]:border-0">
                  {Object.entries(groupedPermissions).map(([category, permissions], index) => (
                    <Fragment key={index}>
                      <tr className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted bg-muted/50">
                        <td
                          colSpan={allRoles.length + 1}
                          className="p-4 align-middle font-bold text-sm bg-primary/10 sticky left-0"
                        >
                          {category}
                        </td>
                      </tr>
                      {permissions.map((permission) => (
                        <tr key={permission.id} className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                          <td className="p-4 align-middle font-medium sticky left-0 bg-background border-r z-10">
                            <div>
                              <div className="text-sm">{permission.name}</div>
                              <div className="text-xs text-muted-foreground">{permission.id}</div>
                            </div>
                          </td>
                          {allRoles.map((role) => {
                            const rolePermission = role.permissions.find(p => p.permission === permission.id)
                            const hasPermission = rolePermission?.allowed || false

                            return (
                              <td key={role.id} className="p-4 align-middle text-center">
                                <Badge
                                  variant={hasPermission ? "default" : "outline"}
                                  className={cn(
                                    "text-xs cursor-pointer hover:opacity-80 transition-opacity",
                                    loadingToggle && "pointer-events-none opacity-50"
                                  )}
                                  onClick={() => togglePermission(role.id, permission.id)}
                                >
                                  {hasPermission ? "✓" : "✗"}
                                </Badge>
                              </td>
                            )
                          })}
                        </tr>
                      ))}
                    </Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
