"use client";

import { useMemo, useState, Fragment } from "react";
import { Controller, useForm } from "react-hook-form";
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
import { Spinner } from "@/components/ui/spinner";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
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
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import {
  Plus,
  Shield,
  Users,
  Key,
  Settings,
  Pencil,
  Trash2,
  Copy,
  Search,
  Check,
  X,
  Lock,
} from "lucide-react";
import { cn } from "cn";
import { usePermissions } from "@/components/auth/permission-guard";
import { useRoles } from "@/modules/roles/hooks/useRolesQueries";
import { useRolesMutations } from "@/modules/roles/hooks/useRolesMutations";
import {
  usePermissionsMatrix,
  useTogglePermission,
} from "@/modules/roles/hooks/usePermissionsMatrix";
import type {
  RoleResource,
  CreateRoleData,
  UpdateRoleData,
} from "@/modules/roles/types";
import { useTranslation } from "@/context/i18n-context";

interface RoleFormValues {
  name: string;
  guard_name: string;
}

export default function RolesPage() {
  const { t } = useTranslation();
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
            perm.key.toLowerCase().includes(term),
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
      name: `${role.attributes.name} ${t("roles.copy_suffix")}`,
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
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold tracking-tight">
            {t("roles.page_title")}
          </h1>
          <p className="text-sm text-muted-foreground">
            {t("roles.page_desc")}
          </p>
        </div>
        <div className="flex items-center justify-center py-16">
          <div className="flex flex-col items-center gap-3">
            <Spinner className="size-8 text-primary" />
            <p className="text-sm text-muted-foreground">
              {t("roles.loading")}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex flex-col gap-0.5">
          <h1 className="text-2xl font-bold tracking-tight">
            {t("roles.page_title")}
          </h1>
          <p className="text-sm text-muted-foreground">
            {t("roles.page_desc")}
          </p>
        </div>
        {canCreate && (
          <Button onClick={openCreate} size="sm" className="shrink-0">
            <Plus data-icon="inline-start" />
            {t("roles.create_button")}
          </Button>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border-border/80 shadow-2xs">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {t("roles.stats.total_roles")}
            </CardTitle>
            <div className="size-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <Shield className="size-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {data?.meta?.total ?? 0}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {t("roles.stats.total_roles_desc")}
            </p>
          </CardContent>
        </Card>

        <Card className="border-border/80 shadow-2xs">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {t("roles.stats.assigned_users")}
            </CardTitle>
            <div className="size-8 rounded-lg bg-blue-500/10 text-blue-600 flex items-center justify-center shrink-0">
              <Users className="size-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {data?.meta?.assign_to_user ?? 0}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {t("roles.stats.assigned_users_desc")}
            </p>
          </CardContent>
        </Card>

        <Card className="border-border/80 shadow-2xs">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {t("roles.stats.available_permissions")}
            </CardTitle>
            <div className="size-8 rounded-lg bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0">
              <Key className="size-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {data?.meta?.permissions ?? 0}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {t("roles.stats.available_permissions_desc")}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Roles List Section */}
      <Card className="border-border/80 shadow-2xs">
        <CardHeader className="flex flex-row items-center justify-between border-b border-border/40 pb-4">
          <div className="flex flex-col gap-0.5">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <Settings className="size-4 text-primary" />
              <span>{t("roles.roles_list.title")}</span>
            </CardTitle>
            <CardDescription className="text-xs text-muted-foreground">
              {t("roles.roles_list.description")}
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="pt-6">
          {roles.length === 0 ? (
            <div className="text-center py-10 flex flex-col items-center gap-3">
              <div className="size-12 rounded-full bg-muted/60 flex items-center justify-center text-muted-foreground">
                <Shield className="size-6" />
              </div>
              <div className="flex flex-col gap-1 max-w-sm">
                <h3 className="text-base font-semibold">
                  {t("roles.roles_list.empty_title")}
                </h3>
                <p className="text-xs text-muted-foreground">
                  {t("roles.roles_list.empty_desc")}
                </p>
              </div>
              {canCreate && (
                <Button onClick={openCreate} size="sm" className="mt-2">
                  <Plus data-icon="inline-start" />
                  {t("roles.create_first")}
                </Button>
              )}
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {roles.map((role) => {
                const permissions = role.attributes.permissions ?? [];
                const isExpanded = expandedRoles.has(role.id);
                const displayPerms = isExpanded
                  ? permissions
                  : permissions.slice(0, 3);

                return (
                  <Card
                    key={role.id}
                    className="border-border/80 shadow-2xs hover:border-primary/40 transition-all duration-200"
                  >
                    <CardHeader className="pb-3 border-b border-border/30">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="size-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                            <Shield className="size-4" />
                          </div>
                          <div className="flex flex-col gap-0.5 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <CardTitle className="text-base font-bold truncate cursor-help">
                                      {role.attributes.name}
                                    </CardTitle>
                                  </TooltipTrigger>
                                  <TooltipContent side="top">
                                    <p className="font-medium text-xs">
                                      {role.attributes.name}
                                    </p>
                                  </TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                              <Badge
                                variant="outline"
                                className="text-[10px] font-mono py-0 px-1.5 bg-muted/50 border-border"
                              >
                                {role.attributes.guard_name}
                              </Badge>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          {canCreate && (
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              onClick={() => openDuplicate(role)}
                              title={t("common.duplicate") || "Duplicar"}
                            >
                              <Copy className="size-4 text-muted-foreground hover:text-foreground" />
                            </Button>
                          )}
                          {canEdit && (
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              onClick={() => openEdit(role)}
                              title={t("common.edit") || "Editar"}
                            >
                              <Pencil className="size-4 text-muted-foreground hover:text-foreground" />
                            </Button>
                          )}
                          {canDelete && (
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon-sm"
                                  title={t("common.delete") || "Eliminar"}
                                >
                                  <Trash2 className="size-4 text-destructive/80 hover:text-destructive" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>
                                    {t("roles.delete_dialog.title")}
                                  </AlertDialogTitle>
                                  <AlertDialogDescription>
                                    {t("roles.delete_dialog.desc").replace(
                                      "{name}",
                                      role.attributes.name,
                                    )}
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>
                                    {t("roles.delete_dialog.cancel")}
                                  </AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => destroy.mutate(role.id)}
                                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                  >
                                    {t("roles.delete_dialog.confirm")}
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          )}
                        </div>
                      </div>
                    </CardHeader>

                    <CardContent className="pt-3">
                      <div className="flex flex-col gap-2">
                        <span className="text-xs font-medium text-muted-foreground">
                          {t("roles.roles_list.permissions_label")} (
                          {permissions.length})
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {displayPerms.map((perm) => (
                            <Badge
                              key={perm.id}
                              variant="secondary"
                              className="text-[11px] font-normal py-0.5 px-2 bg-muted/70 text-foreground border-border/40"
                            >
                              {perm.attributes.name}
                            </Badge>
                          ))}
                          {permissions.length === 0 && (
                            <span className="text-xs text-muted-foreground italic">
                              {t("roles.roles_list.no_permissions")}
                            </span>
                          )}
                          {permissions.length > 3 && (
                            <Badge
                              variant="outline"
                              className="text-[11px] font-medium cursor-pointer hover:bg-accent hover:text-accent-foreground transition-all select-none"
                              onClick={() => toggleExpanded(role.id)}
                            >
                              {isExpanded
                                ? t("roles.roles_list.show_less")
                                : t("roles.roles_list.show_more").replace(
                                    "{count}",
                                    String(permissions.length - 3),
                                  )}
                            </Badge>
                          )}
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

      {/* Permissions Matrix Section */}
      <Card className="border-border/80 shadow-2xs">
        <CardHeader className="border-b border-border/40 pb-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex flex-col gap-0.5">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <Lock className="size-4 text-primary" />
                <span>{t("roles.matrix.title")}</span>
              </CardTitle>
              <CardDescription className="text-xs text-muted-foreground">
                {t("roles.matrix.description")}
              </CardDescription>
            </div>

            <div className="relative w-full sm:w-72 shrink-0">
              <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
              <Input
                placeholder={t("roles.matrix.search_placeholder")}
                value={permissionSearch}
                onChange={(e) => setPermissionSearch(e.target.value)}
                className="pl-8 text-xs h-9"
              />
              {permissionSearch && (
                <button
                  type="button"
                  onClick={() => setPermissionSearch("")}
                  className="absolute right-2.5 top-2.5 text-muted-foreground hover:text-foreground"
                >
                  <X className="size-3.5" />
                </button>
              )}
            </div>
          </div>
        </CardHeader>

        <CardContent className="pt-6">
          {matrixLoading ? (
            <div className="flex flex-col items-center justify-center py-12 gap-3">
              <Spinner className="size-6 text-primary" />
              <p className="text-xs text-muted-foreground">
                {t("roles.matrix.loading")}
              </p>
            </div>
          ) : !matrixData ? null : (
            <div className="rounded-xl border border-border/80 overflow-hidden shadow-2xs">
              <div className="max-h-[600px] overflow-auto">
                <table className="w-full text-sm border-collapse">
                  <thead className="sticky top-0 bg-background/95 backdrop-blur-md z-30 shadow-2xs">
                    <tr className="border-b border-border">
                      <th className="h-11 px-4 text-left align-middle font-semibold text-xs text-muted-foreground sticky left-0 z-40 bg-background border-r border-border min-w-[260px]">
                        {t("roles.matrix.permission_column")}
                      </th>
                      {matrixData.roles.map((role) => (
                        <th
                          key={role.id}
                          className="h-11 px-3 align-middle font-semibold text-xs text-foreground text-center min-w-[130px] bg-background border-r border-border/50 last:border-r-0"
                        >
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <span className="truncate max-w-[120px] inline-block cursor-help hover:text-primary transition-colors">
                                  {role.name}
                                </span>
                              </TooltipTrigger>
                              <TooltipContent
                                side="top"
                                className="font-semibold text-xs"
                              >
                                {role.name}
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {filteredGroups.length === 0 && (
                      <tr>
                        <td
                          colSpan={matrixData.roles.length + 1}
                          className="p-8 text-center text-xs text-muted-foreground"
                        >
                          {t("roles.matrix.no_matches")}
                        </td>
                      </tr>
                    )}
                    {filteredGroups.map((group) => (
                      <Fragment key={group.key}>
                        {/* Group Header */}
                        <tr className="bg-primary/5 border-y border-border/60">
                          <td
                            colSpan={matrixData.roles.length + 1}
                            className="py-2.5 px-4 font-bold text-xs text-primary sticky left-0 z-20 bg-primary/5"
                          >
                            <span className="uppercase tracking-wider">
                              {group.name}
                            </span>
                          </td>
                        </tr>
                        {group.permissions.map((perm) => (
                          <tr
                            key={perm.key}
                            className="hover:bg-muted/40 transition-colors"
                          >
                            <td className="p-3.5 align-middle font-medium sticky left-0 bg-background border-r border-border z-10">
                              <div className="flex flex-col gap-0.5">
                                <span className="text-xs font-semibold text-foreground">
                                  {perm.label}
                                </span>
                                <span className="text-[11px] font-mono text-muted-foreground/80">
                                  {perm.key}
                                </span>
                              </div>
                            </td>
                            {matrixData.roles.map((role) => {
                              const hasIt = role.permissions.includes(perm.key);
                              return (
                                <td
                                  key={role.id}
                                  className="p-2.5 align-middle text-center border-r border-border/40 last:border-r-0"
                                >
                                  <button
                                    type="button"
                                    disabled={togglePermission.isPending}
                                    onClick={() =>
                                      togglePermission.mutate({
                                        role_id: role.id,
                                        permission_name: perm.key,
                                      })
                                    }
                                    className={cn(
                                      "inline-flex items-center justify-center size-7 rounded-lg transition-all cursor-pointer select-none border",
                                      hasIt
                                        ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/25 shadow-2xs"
                                        : "bg-muted/30 text-muted-foreground/40 border-border/40 hover:bg-muted/80 hover:text-muted-foreground",
                                      togglePermission.isPending &&
                                        "opacity-50 pointer-events-none",
                                    )}
                                    title={
                                      hasIt
                                        ? "Permiso concedido (clic para quitar)"
                                        : "Sin permiso (clic para conceder)"
                                    }
                                  >
                                    {hasIt ? (
                                      <Check className="size-4 shrink-0 stroke-[2.5]" />
                                    ) : (
                                      <X className="size-3.5 shrink-0 stroke-[1.5]" />
                                    )}
                                  </button>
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
          )}
        </CardContent>
      </Card>

      {/* Dialog Create / Edit Role */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[480px]">
          <DialogHeader>
            <DialogTitle>
              {selectedRole
                ? t("roles.dialog.edit_title")
                : t("roles.dialog.create_title")}
            </DialogTitle>
            <DialogDescription>
              {selectedRole
                ? t("roles.dialog.edit_desc")
                : t("roles.dialog.create_desc")}
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="flex flex-col gap-4"
          >
            <Controller
              control={form.control}
              name="name"
              rules={{ required: t("roles.dialog.name_required") }}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>
                    {t("roles.dialog.name_label")}
                  </FieldLabel>
                  <Input
                    id={field.name}
                    placeholder={t("roles.dialog.name_placeholder")}
                    aria-invalid={fieldState.invalid}
                    {...field}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <Controller
              control={form.control}
              name="guard_name"
              rules={{ required: t("roles.dialog.guard_required") }}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>
                    {t("roles.dialog.guard_label")}
                  </FieldLabel>
                  <Input
                    id={field.name}
                    placeholder="web"
                    aria-invalid={fieldState.invalid}
                    {...field}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsDialogOpen(false)}
              >
                {t("roles.dialog.cancel")}
              </Button>
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? (
                  <>
                    <Spinner data-icon="inline-start" />
                    {t("roles.dialog.saving")}
                  </>
                ) : selectedRole ? (
                  t("roles.dialog.save_edit")
                ) : (
                  t("roles.dialog.save_create")
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
