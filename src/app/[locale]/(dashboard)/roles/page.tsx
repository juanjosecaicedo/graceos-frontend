"use client";

import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
} from "@/components/ui/alert-dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Fragment } from "react";
import {
  Plus,
  Shield,
  Users,
  Key,
  Settings,
  Edit,
  Trash2,
  Copy,
  Loader2,
  Search,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { usePermissions } from "@/components/auth/permission-guard";
import { useRoles } from "@/modules/roles/hooks/useRolesQueries";
import { useRolesMutations } from "@/modules/roles/hooks/useRolesMutations";
import { usePermissionsMatrix, useTogglePermission } from "@/modules/roles/hooks/usePermissionsMatrix";
import type { RoleResource, CreateRoleData, UpdateRoleData } from "@/modules/roles/types";

interface RoleFormValues {
  name: string;
  guard_name: string;
}

export default function RolesPage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState<RoleResource | null>(null);
  const [expandedRoles, setExpandedRoles] = useState<Set<string>>(new Set());
  const [permissionSearch, setPermissionSearch] = useState("");

  const { hasPermission } = usePermissions();
  const canCreate = hasPermission("create_roles");
  const canEdit = hasPermission("edit_roles");
  const canDelete = hasPermission("delete_roles");

  const { data, isLoading } = useRoles({ per_page: 100 });
  const { create, update, destroy } = useRolesMutations();
  const { data: matrixData, isLoading: matrixLoading } = usePermissionsMatrix();
  const togglePermission = useTogglePermission();

  const roles = data?.data ?? [];

  const filteredGroups = useMemo(() => {
    if (!matrixData) return [];
    const term = permissionSearch.trim().toLowerCase();
    if (!term) return matrixData.groups;

    return matrixData.groups
      .map((group) => ({
        ...group,
        permissions: group.permissions.filter(
          (perm) =>
            perm.label.toLowerCase().includes(term) ||
            perm.key.toLowerCase().includes(term)
        ),
      }))
      .filter((group) => group.permissions.length > 0);
  }, [matrixData, permissionSearch]);

  const form = useForm<RoleFormValues>({
    defaultValues: { name: "", guard_name: "web" },
  });

  const openCreate = () => {
    setSelectedRole(null);
    form.reset({ name: "", guard_name: "web" });
    setIsDialogOpen(true);
  };

  const openEdit = (role: RoleResource) => {
    setSelectedRole(role);
    form.reset({
      name: role.attributes.name,
      guard_name: role.attributes.guard_name,
    });
    setIsDialogOpen(true);
  };

  const openDuplicate = (role: RoleResource) => {
    setSelectedRole(null);
    form.reset({
      name: `${role.attributes.name} (Copia)`,
      guard_name: role.attributes.guard_name,
    });
    setIsDialogOpen(true);
  };

  const onSubmit = async (values: RoleFormValues) => {
    if (selectedRole) {
      const payload: UpdateRoleData = { id: selectedRole.id, ...values };
      await update.mutateAsync(payload);
    } else {
      const payload: CreateRoleData = { ...values };
      await create.mutateAsync(payload);
    }
    setIsDialogOpen(false);
  };

  const toggleExpanded = (id: string) => {
    setExpandedRoles((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Roles y Permisos</h1>
            <p className="text-muted-foreground">
              Sistema de roles personalizable con permisos granulares
            </p>
          </div>
        </div>
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-4" />
            <p className="text-muted-foreground">Cargando roles y permisos...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Roles y Permisos</h1>
          <p className="text-muted-foreground">
            Sistema de roles personalizable con permisos granulares
          </p>
        </div>
        {canCreate && (
          <Button onClick={openCreate}>
            <Plus className="mr-2 h-4 w-4" />
            Crear Rol Personalizado
          </Button>
        )}
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Roles</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data?.meta?.total}</div>
            <p className="text-xs text-muted-foreground">Roles registrados</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Usuarios Asignados</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data?.meta?.assign_to_user}</div>
            <p className="text-xs text-muted-foreground">Total usuarios con roles</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Permisos Disponibles</CardTitle>
            <Key className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data?.meta?.permissions}</div>
            <p className="text-xs text-muted-foreground">Permisos granulares</p>
          </CardContent>
        </Card>
      </div>

      {/* Roles grid */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Settings className="h-5 w-5" />
            <span>Roles</span>
          </CardTitle>
          <CardDescription>Roles configurados en el sistema</CardDescription>
        </CardHeader>
        <CardContent>
          {roles.length === 0 ? (
            <div className="text-center py-8">
              <Settings className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">No hay roles</h3>
              <p className="text-muted-foreground mb-4">
                Crea roles específicos para las necesidades de tu iglesia
              </p>
              {canCreate && (
                <Button onClick={openCreate}>
                  <Plus className="mr-2 h-4 w-4" />
                  Crear Primer Rol
                </Button>
              )}
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {roles.map((role) => {
                const permissions = role.attributes.permissions ?? [];
                const isExpanded = expandedRoles.has(role.id);
                const displayPerms = isExpanded ? permissions : permissions.slice(0, 3);

                return (
                  <Card key={role.id} className="border-2 border-dashed">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="p-2 rounded-lg bg-primary text-primary-foreground">
                            <Shield className="h-5 w-5" />
                          </div>
                          <div>
                            <CardTitle className="text-lg flex items-center space-x-2">
                              <span>{role.attributes.name}</span>
                              <Badge variant="secondary" className="text-xs">
                                {role.attributes.guard_name}
                              </Badge>
                            </CardTitle>
                          </div>
                        </div>
                        <div className="flex space-x-1">
                          {canCreate && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => openDuplicate(role)}
                            >
                              <Copy className="h-4 w-4" />
                            </Button>
                          )}
                          {canEdit && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => openEdit(role)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                          )}
                          {canDelete && (
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button variant="ghost" size="sm">
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>
                                    ¿Eliminar rol?
                                  </AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Esto eliminará permanentemente el rol{" "}
                                    <strong>{role.attributes.name}</strong>. Esta
                                    acción no se puede deshacer.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => destroy.mutate(role.id)}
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
                        <div>
                          <span className="text-sm text-muted-foreground mb-2 block">
                            Permisos:
                          </span>
                          <div className="flex flex-wrap gap-1">
                            {displayPerms.map((perm) => (
                              <Badge
                                key={perm.id}
                                variant="secondary"
                                className="text-xs"
                              >
                                {perm.attributes.name}
                              </Badge>
                            ))}
                            {permissions.length === 0 && (
                              <span className="text-xs text-muted-foreground">
                                Sin permisos asignados
                              </span>
                            )}
                            {permissions.length > 3 && (
                              <Badge
                                variant="outline"
                                className="text-xs cursor-pointer hover:bg-accent"
                                onClick={() => toggleExpanded(role.id)}
                              >
                                {isExpanded
                                  ? "Mostrar menos"
                                  : `+${permissions.length - 3} más`}
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Matriz de permisos */}
      <Card>
        <CardHeader>
          <CardTitle>Matriz de Permisos</CardTitle>
          <CardDescription>Vista general de permisos por rol — haz clic en cada celda para activar o desactivar</CardDescription>
        </CardHeader>
        <CardContent>
          {matrixLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : !matrixData ? null : (
            <div className="space-y-4">
              <div className="relative max-w-sm">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar permiso por nombre o clave..."
                  value={permissionSearch}
                  onChange={(e) => setPermissionSearch(e.target.value)}
                  className="pl-8"
                />
              </div>
              <div className="border rounded-md">
                <div className="max-h-[600px] overflow-auto">
                  <table className="w-full caption-bottom text-sm">
                    <thead className="sticky top-0 bg-background z-50">
                      <tr className="border-b">
                        <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground sticky left-0 z-20 bg-background border-r min-w-[250px]">
                          Permiso
                        </th>
                        {matrixData.roles.map((role) => (
                          <th
                            key={role.id}
                            className="h-12 px-4 align-middle font-medium text-muted-foreground text-center min-w-[130px] bg-background"
                          >
                            <span className="text-xs">{role.name}</span>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="[&_tr:last-child]:border-0">
                      {filteredGroups.length === 0 && (
                        <tr>
                          <td
                            colSpan={matrixData.roles.length + 1}
                            className="p-8 text-center text-sm text-muted-foreground"
                          >
                            No se encontraron permisos que coincidan con la búsqueda.
                          </td>
                        </tr>
                      )}
                      {filteredGroups.map((group) => (
                        <Fragment key={group.key}>
                          <tr className="border-b bg-muted/50">
                            <td
                              colSpan={matrixData.roles.length + 1}
                              className="p-4 align-middle font-bold text-sm bg-primary/10 sticky left-0"
                            >
                              {group.name}
                            </td>
                          </tr>
                          {group.permissions.map((perm) => (
                            <tr key={perm.key} className="border-b transition-colors hover:bg-muted/50">
                              <td className="p-4 align-middle font-medium sticky left-0 bg-background border-r z-10">
                                <div>
                                  <div className="text-sm">{perm.label}</div>
                                  <div className="text-xs text-muted-foreground">{perm.key}</div>
                                </div>
                              </td>
                              {matrixData.roles.map((role) => {
                                const hasIt = role.permissions.includes(perm.key);
                                return (
                                  <td key={role.id} className="p-4 align-middle text-center">
                                    <Badge
                                      variant={hasIt ? "default" : "outline"}
                                      className={cn(
                                        "text-xs cursor-pointer hover:opacity-80 transition-opacity select-none",
                                        togglePermission.isPending && "pointer-events-none opacity-50"
                                      )}
                                      onClick={() =>
                                        togglePermission.mutate({
                                          role_id: role.id,
                                          permission_name: perm.key,
                                        })
                                      }
                                    >
                                      {hasIt ? "✓" : "✗"}
                                    </Badge>
                                  </td>
                                );
                              })}
                            </tr>
                          ))}
                        </Fragment>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dialog crear/editar */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[480px]">
          <DialogHeader>
            <DialogTitle>
              {selectedRole ? "Editar Rol" : "Crear Nuevo Rol"}
            </DialogTitle>
            <DialogDescription>
              {selectedRole
                ? "Actualiza la información del rol."
                : "Crea un nuevo rol con permisos específicos para tu organización."}
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                rules={{ required: "El nombre es obligatorio" }}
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
                name="guard_name"
                rules={{ required: "El guard es obligatorio" }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Guard</FormLabel>
                    <FormControl>
                      <Input placeholder="web" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsDialogOpen(false)}
                >
                  Cancelar
                </Button>
                <Button type="submit" disabled={form.formState.isSubmitting}>
                  {form.formState.isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Guardando...
                    </>
                  ) : selectedRole ? (
                    "Actualizar Rol"
                  ) : (
                    "Crear Rol"
                  )}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
