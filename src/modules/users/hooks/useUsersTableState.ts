import { useState, useMemo, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useTranslation } from "@/context/i18n-context";
import { userKeys } from "@/lib/cache/user-keys";
import { useUsers } from "./useUsersQueries";
import { useUsersMutations } from "./useUsersMutations";
import { useRolesField } from "@/modules/roles/hooks/useRolesQueries";
import type { Filters, UserResource, UsersCollection } from "../types";

export function useUsersTableState() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [selectedUser, setSelectedUser] = useState<UserResource | null>(null);
  const [userToAssignChurch, setUserToAssignChurch] = useState<{
    user: UserResource;
    showDialog: boolean;
    churchIds: number[];
  } | null>(null);

  const [filtersData, setFiltersData] = useState<Filters>({
    search: "", roles: [], is_active: "all", page: 1, per_page: 10,
  });

  const { data: usersData, isLoading: loadingUsers } = useUsers(filtersData);
  const { destroy, isLoading: mutationLoading } = useUsersMutations();
  const { data: rolesData, error: rolesError } = useRolesField();
  const roles = useMemo(() => rolesData?.data ?? [], [rolesData]);
  const users = useMemo(() => usersData?.data || [], [usersData]);

  useEffect(() => {
    if (rolesError) toast.error(t("users.messages.fetch_roles_error"));
  }, [rolesError, t]);

  const handleActiveChange = async (user: UserResource, checked: boolean) => {
    const queryKey = userKeys.list(filtersData);
    const previous = queryClient.getQueryData(queryKey);
    queryClient.setQueryData(queryKey, (old: UsersCollection | undefined) => {
      if (!old) return old;
      return {
        ...old,
        data: old.data.map((u: UserResource) =>
          u.id === user.id ? { ...u, attributes: { ...u.attributes, is_active: checked } } : u,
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
  };

  return {
    usersData,
    loadingUsers,
    mutationLoading,
    roles,
    users,
    filtersData,
    setFiltersData,
    selectedUser,
    setSelectedUser,
    userToAssignChurch,
    setUserToAssignChurch,
    handleActiveChange,
    handleDelete: (id: string) => destroy.mutateAsync(id),
    handleRefresh: () => queryClient.invalidateQueries({ queryKey: userKeys.list(filtersData) }),
  };
}

