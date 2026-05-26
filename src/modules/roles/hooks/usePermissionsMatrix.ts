import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { BaseApi } from "@/lib/api/baseApi";
import type {
  PermissionsMatrix,
  TogglePermissionPayload,
  TogglePermissionResponse,
} from "@/types/permissions";
import { permissionsKeys } from "@/lib/cache/permissions-keys";
import { toast } from "sonner";

const api = new (class extends BaseApi {
  constructor() {
    super("/api");
  }
})();

export const usePermissionsMatrix = () => {
  return useQuery<PermissionsMatrix>({
    queryKey: permissionsKeys.matrix(),
    queryFn: () => api.request<PermissionsMatrix>("/permissions/matrix"),
  });
};

export const useTogglePermission = () => {
  const queryClient = useQueryClient();

  return useMutation<TogglePermissionResponse, Error, TogglePermissionPayload>({
    mutationFn: (payload) =>
      api.request<TogglePermissionResponse>("/role-permissions/toggle", {
        method: "POST",
        body: JSON.stringify(payload),
      }),

    onMutate: async ({ role_id, permission_name }) => {
      await queryClient.cancelQueries({ queryKey: permissionsKeys.matrix() });

      const previous = queryClient.getQueryData<PermissionsMatrix>(
        permissionsKeys.matrix()
      );

      queryClient.setQueryData<PermissionsMatrix>(
        permissionsKeys.matrix(),
        (old) => {
          if (!old) return old;
          return {
            ...old,
            roles: old.roles.map((role) => {
              if (role.id !== role_id) return role;
              const hasIt = role.permissions.includes(permission_name);
              return {
                ...role,
                permissions: hasIt
                  ? role.permissions.filter((p) => p !== permission_name)
                  : [...role.permissions, permission_name],
              };
            }),
          };
        }
      );

      return { previous };
    },

    onError: (_err, _vars, context: any) => {
      if (context?.previous) {
        queryClient.setQueryData(permissionsKeys.matrix(), context.previous);
      }
      toast.error("Error al actualizar el permiso", { position: "top-right" });
    },
  });
};
