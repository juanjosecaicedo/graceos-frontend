import { useMutation, useQueryClient } from "@tanstack/react-query";
import { commercialUsersApi } from "../api-client/commercial-users";
import { ApiError } from "@/types/Api";
import { CreateData, DataResponse, UpdateData } from "../types/commercial-users";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import { extractContactFields, saveContactInfo } from "./commercial-users-helpers";

export const useCommercialUsersMutations = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const create = useMutation<DataResponse, ApiError, CreateData>({
    mutationFn: async (data) => {
      const { user, contact } = extractContactFields(data as unknown as Record<string, unknown>);
      const result = await commercialUsersApi.create(user as unknown as CreateData);
      await saveContactInfo(result.data.id, contact);
      return result;
    },
    onError: (err) => toast.error(t("commercial_users.messages.create_error"), { description: err.message }),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ["commercial-users"] });
      toast.success(t("commercial_users.messages.create_success"), {
        description: t("commercial_users.messages.name_desc", { name: res.data.attributes.name }),
      });
    },
  });

  const update = useMutation<DataResponse, ApiError, UpdateData>({
    mutationFn: async ({ id, ...data }: UpdateData) => {
      const { user, contact } = extractContactFields(data as unknown as Record<string, unknown>);
      const result = await commercialUsersApi.update(id, user as unknown as Partial<CreateData>);
      const contactId = result.data.attributes.contact_information?.data?.id;
      await saveContactInfo(id, contact, contactId);
      return result;
    },
    onError: (err) => toast.error(t("commercial_users.messages.update_error"), { description: err.message }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["commercial-users"] });
      toast.success(t("commercial_users.messages.update_success"));
    },
  });

  const destroy = useMutation<void, ApiError, number | string>({
    mutationFn: (id) => commercialUsersApi.delete(id),
    onError: (err) => toast.error(t("commercial_users.messages.delete_error"), { description: err.message }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["commercial-users"] });
      toast.success(t("commercial_users.messages.delete_success"));
    },
  });

  const syncFromSiigo = useMutation<void, ApiError>({
    mutationFn: () => commercialUsersApi.syncFromSiigo(),
    onError: (err) => toast.error(t("commercial_users.messages.sync_error"), { description: err.message }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["commercial-users"] });
      toast.success(t("commercial_users.messages.sync_success"), {
        description: t("commercial_users.messages.sync_success_desc"),
      });
    },
  });

  return { create, update, destroy, syncFromSiigo, isLoading: create.isPending || update.isPending || destroy.isPending };
};
