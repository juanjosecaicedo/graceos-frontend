"use client";

import { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Plus,
  Users as UsersIcon,
  UserCheck,
  ShieldCheck,
  KeyRound,
} from "lucide-react";
import { toast } from "sonner";
import {
  PermissionGuard,
  usePermissions,
} from "@/components/auth/permission-guard";
import { DataTable, type DataTableFilter } from "@/components/data-table";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  userPasswordSchema,
  UserPasswordFormData,
} from "@/modules/users/validations";
import { useTranslation } from "@/context/i18n-context";
import { handleGenericFilterChange, STATUS } from "@/lib/utils";
import PasswordField from "@/components/password-field";
import { useUsers } from "@/modules/users/hooks/useUsersQueries";
import { useUsersMutations } from "@/modules/users/hooks/useUsersMutations";
import { useRolesField } from "@/modules/roles/hooks/useRolesQueries";
import type {
  Filters,
  UserResource,
  UsersCollection,
} from "@/modules/users/types";
import { getUserColumns } from "@/modules/users/components/user-columns";
import AssignChurches from "@/modules/users/components/assign-churches";
import { useQueryClient } from "@tanstack/react-query";
import { userKeys } from "@/lib/cache/user-keys";
import { useRouter } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";

function UserStatsCards({
  usersData,
  isLoading,
}: {
  usersData: UsersCollection | undefined;
  isLoading?: boolean;
}) {
  const { t } = useTranslation();

  if (isLoading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="border-border/80 shadow-2xs">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <Skeleton className="h-4 w-28 rounded-md" />
              <Skeleton className="size-9 rounded-xl" />
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              <Skeleton className="h-8 w-20 rounded-md" />
              <Skeleton className="h-1.5 w-full rounded-full" />
              <Skeleton className="h-3 w-32 rounded-md" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const meta = usersData?.meta;
  const total = meta?.total || 0;
  const activeUsers = meta?.active_users || 0;
  const systemRoles = meta?.roles || 0;
  const rolesAssign = meta?.roles_assign || 0;

  const activePct = total > 0 ? Math.round((activeUsers / total) * 100) : 0;

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {/* Card 1: Total Users */}
      <Card className="border-border/80 shadow-2xs hover:shadow-xs hover:border-primary/30 transition-all duration-200">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            {t("users.stats.total_users")}
          </CardTitle>
          <div className="size-9 rounded-xl bg-primary/10 text-primary border border-primary/20 flex items-center justify-center shrink-0">
            <UsersIcon className="size-4" />
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-extrabold tracking-tight text-foreground">
              {total}
            </span>
            <Badge
              variant="outline"
              className="text-[11px] font-medium bg-primary/5 text-primary border-primary/20"
            >
              100%
            </Badge>
          </div>
          <Progress value={100} className="h-1.5" />
          <p className="text-xs text-muted-foreground">
            {t("users.stats.total_users_desc")}
          </p>
        </CardContent>
      </Card>

      {/* Card 2: Active Users */}
      <Card className="border-border/80 shadow-2xs hover:shadow-xs hover:border-emerald-500/30 transition-all duration-200">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            {t("users.stats.active_users")}
          </CardTitle>
          <div className="size-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 flex items-center justify-center shrink-0">
            <UserCheck className="size-4" />
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-extrabold tracking-tight text-foreground">
              {activeUsers}
            </span>
            <Badge
              variant="outline"
              className="text-[11px] font-medium bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25"
            >
              {activePct}%
            </Badge>
          </div>
          <Progress
            value={activePct}
            className="h-1.5"
            indicatorClassName="bg-emerald-500"
          />
          <p className="text-xs text-muted-foreground">
            {t("users.stats.active_users_desc", { percentage: activePct })}
          </p>
        </CardContent>
      </Card>

      {/* Card 3: System Roles */}
      <Card className="border-border/80 shadow-2xs hover:shadow-xs hover:border-purple-500/30 transition-all duration-200">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            {t("users.stats.system_roles")}
          </CardTitle>
          <div className="size-9 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20 flex items-center justify-center shrink-0">
            <ShieldCheck className="size-4" />
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-extrabold tracking-tight text-foreground">
              {systemRoles}
            </span>
            <Badge
              variant="outline"
              className="text-[11px] font-medium bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/25"
            >
              Definidos
            </Badge>
          </div>
          <Progress
            value={100}
            className="h-1.5"
            indicatorClassName="bg-purple-500"
          />
          <p className="text-xs text-muted-foreground">
            {t("users.stats.system_roles_desc")}
          </p>
        </CardContent>
      </Card>

      {/* Card 4: Roles Assigned */}
      <Card className="border-border/80 shadow-2xs hover:shadow-xs hover:border-blue-500/30 transition-all duration-200">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            {t("users.stats.roles_assign")}
          </CardTitle>
          <div className="size-9 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 flex items-center justify-center shrink-0">
            <KeyRound className="size-4" />
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-extrabold tracking-tight text-foreground">
              {rolesAssign}
            </span>
            <Badge
              variant="outline"
              className="text-[11px] font-medium bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/25"
            >
              Asignaciones
            </Badge>
          </div>
          <Progress
            value={100}
            className="h-1.5"
            indicatorClassName="bg-blue-500"
          />
          <p className="text-xs text-muted-foreground">
            {t("users.stats.roles_assign_desc")}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

export default function UsersContent() {
  const { t } = useTranslation();
  const router = useRouter();

  const permissions = usePermissions();
  const canEdit = permissions.hasPermission("edit_users");
  const canDelete = permissions.hasPermission("delete_users");

  const [isDialogPasswordOpen, setIsDialogPasswordOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserResource | null>(null);
  const [userToAssignChurch, setUserToAssignChurch] = useState<{
    user: UserResource;
    showDialog: boolean;
    churchIds: number[];
  } | null>(null);

  const [filtersData, setFiltersData] = useState<Filters>({
    search: "",
    roles: [],
    is_active: "all",
    page: 1,
    per_page: 10,
  });

  const queryClient = useQueryClient();
  const { data: usersData, isLoading: loadingUsers } = useUsers(filtersData);
  const { destroy, isLoading: mutationLoading } = useUsersMutations();
  const { data: rolesData, error: rolesError } = useRolesField();
  const roles = useMemo(() => rolesData?.data ?? [], [rolesData]);

  const users = useMemo(() => usersData?.data || [], [usersData]);
  const pagination = useMemo(
    () => ({
      page: usersData?.meta.current_page || 1,
      pageSize: usersData?.meta.per_page || 10,
      total: usersData?.meta.total || 0,
    }),
    [usersData],
  );

  const getStatusLabel = (status: string) => {
    const statuses: Record<string, string> = {
      1: t("users.status.active"),
      0: t("users.status.inactive"),
    };
    return statuses[status] || status;
  };

  useEffect(() => {
    if (rolesError) {
      toast.error(t("users.messages.fetch_roles_error"));
    }
  }, [rolesError, t]);

  const handleEdit = (user: UserResource) => {
    router.push(`users/${user.id}/edit`);
  };

  const handleDelete = async (id: string) => {
    try {
      await destroy.mutateAsync(id);
    } catch {
      // error handled by mutation
    }
  };

  const handleManualRefresh = async () => {
    await queryClient.invalidateQueries({
      queryKey: userKeys.list(filtersData),
    });
  };

  const formPassword = useForm<UserPasswordFormData>({
    resolver: zodResolver(userPasswordSchema),
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmitPassword = async (data: UserPasswordFormData) => {
    if (!selectedUser) return;
    try {
      const response = await fetch(`/api/users/${selectedUser.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to update password");
      toast.success(t("users.messages.password_updated"), {
        description: t("users.messages.password_updated_desc"),
      });
      setIsDialogPasswordOpen(false);
      setSelectedUser(null);
      formPassword.reset({ password: "", confirmPassword: "" });
    } catch {
      toast.error(t("users.messages.password_update_error"));
    }
  };

  const columns = getUserColumns({
    t,
    onAssignChurches: (user, churchIds) => {
      setUserToAssignChurch({ user, showDialog: true, churchIds });
    },
    onActiveChange: async (user, checked) => {
      const queryKey = userKeys.list(filtersData);
      const previous = queryClient.getQueryData(queryKey);

      queryClient.setQueryData(queryKey, (old: UsersCollection | undefined) => {
        if (!old) return old;
        return {
          ...old,
          data: old.data.map((u: UserResource) =>
            u.id === user.id
              ? { ...u, attributes: { ...u.attributes, is_active: checked } }
              : u,
          ),
        };
      });

      try {
        await fetch(`/api/users/${user.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ is_active: checked }),
        });
        queryClient.invalidateQueries({ queryKey });
      } catch {
        queryClient.setQueryData(queryKey, previous);
        toast.error(t("users.messages.status_update_error"));
      }
    },
  });

  const filters: DataTableFilter[] = [
    {
      key: "role",
      label: t("users.filters.role"),
      value: filtersData.roles || [],
      isMulti: true,
      onChange: (value) =>
        handleGenericFilterChange("roles", value, setFiltersData),
      options: roles.map((role) => ({
        label: role.attributes.name,
        value: role.attributes.name,
      })),
    },
    {
      key: "status",
      label: t("users.filters.status"),
      value: filtersData.is_active || "all",
      onChange: (value) =>
        handleGenericFilterChange("is_active", value, setFiltersData),
      options: [
        { label: t("users.filters.all_statuses"), value: "all" },
        ...STATUS.map((s) => ({ ...s, label: getStatusLabel(s.value) })),
      ],
    },
  ];

  const loading = loadingUsers || mutationLoading;

  return (
    <div className="flex flex-col gap-6">
      <UserStatsCards usersData={usersData} isLoading={loadingUsers} />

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
          onPageChange: (page) =>
            handleGenericFilterChange("page", page, setFiltersData),
          onPageSizeChange: (pageSize) =>
            handleGenericFilterChange("per_page", pageSize, setFiltersData),
        }}
        onSearchChange={(value) =>
          handleGenericFilterChange("search", value, setFiltersData)
        }
        toolbar={
          <PermissionGuard permissions={["create_users"]}>
            <Button onClick={() => router.push("users/create")}>
              <Plus data-icon="inline-start" />
              {t("users.actions.new_user")}
            </Button>
          </PermissionGuard>
        }
        enableColumnVisibility={true}
        enableColumnOrdering
        storageKey="users_table"
        enableColumnSizing
        enableSelection={false}
        enableSorting={true}
        showConfirmOnDelete={true}
        emptyMessage={t("users.messages.empty_message")}
        timestamps
      />

      <AssignChurches
        userToAssignChurch={userToAssignChurch}
        setUserToAssignChurchAction={setUserToAssignChurch}
      />

      <Dialog
        open={isDialogPasswordOpen}
        onOpenChange={setIsDialogPasswordOpen}
      >
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>{t("users.password_dialog.title")}</DialogTitle>
          </DialogHeader>
          <form
            onSubmit={formPassword.handleSubmit(onSubmitPassword)}
            className="flex flex-col gap-4"
          >
            <div className="flex flex-col gap-2">
              <PasswordField
                control={formPassword.control}
                name="password"
                label={t("users.password_dialog.password")}
                autoComplete="new-password"
              />
            </div>
            <div className="flex flex-col gap-2">
              <PasswordField
                control={formPassword.control}
                name="confirmPassword"
                label={t("users.password_dialog.confirm_password")}
                autoComplete="new-password"
              />
            </div>
            <DialogFooter className="pt-2">
              <Button
                type="submit"
                disabled={formPassword.formState.isSubmitting}
              >
                {formPassword.formState.isSubmitting ? (
                  <>
                    <Spinner data-icon="inline-start" />
                    {t("users.form.saving")}
                  </>
                ) : (
                  t("users.password_dialog.change_button")
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
