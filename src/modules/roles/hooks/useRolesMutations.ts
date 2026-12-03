import { useQueryClient, useMutation } from "@tanstack/react-query";
import type { RoleResource, CreateRoleData, UpdateRoleData } from "@/modules/roles/types";
import type { ApiError } from "@/types/Api";
import { roleApi } from "@/modules/roles/api-client/roles";
import { roleKeys } from "@/lib/cache/role-keys";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";

export const useRolesMutations = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const create = useMutation<RoleResource, ApiError, CreateRoleData>({
    mutationFn: (data) => roleApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: roleKeys.lists() });
      toast.success(t("roles.messages.create_success"), { position: "top-right" });
    },
    onError: (error) => {
      toast.error(t("roles.messages.create_error"), {
        position: "top-right",
        description: error.message,
      });
    },
  });

  const update = useMutation<RoleResource, ApiError, UpdateRoleData>({
    mutationFn: ({ id, ...data }) => roleApi.update(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: roleKeys.lists() });
      queryClient.invalidateQueries({ queryKey: roleKeys.detail(id) });
      toast.success(t("roles.messages.update_success"), { position: "top-right" });
    },
    onError: (error) => {
      toast.error(t("roles.messages.update_error"), {
        position: "top-right",
        description: error.message,
      });
    },
  });

  const destroy = useMutation<void, ApiError, string>({
    mutationFn: (id) => roleApi.delete(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: roleKeys.lists() });
      queryClient.removeQueries({ queryKey: roleKeys.detail(id) });
      toast.success(t("roles.messages.delete_success"), { position: "top-right" });
    },
    onError: (error) => {
      toast.error(t("roles.messages.delete_error"), {
        position: "top-right",
        description: error.message,
      });
    },
  });

  return {
    create,
    update,
    destroy,
    isLoading: create.isPending || update.isPending || destroy.isPending,
  };
};
