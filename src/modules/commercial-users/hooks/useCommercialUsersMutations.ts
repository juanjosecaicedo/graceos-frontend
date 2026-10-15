import { useMutation, useQueryClient } from "@tanstack/react-query";
import { commercialUsersApi } from "@/modules/commercial-users/api-client/commercial-users";
import { commercialUserContactInfoApi } from "@/modules/commercial-users/api-client/contact-information";
import { ApiError } from "@/types/Api";
import {
  CommercialUserResource,
  CommercialUsersCollection,
  CreateData,
  DataResponse,
  UpdateData,
} from "@/modules/commercial-users/types/commercial-users";
import { toast } from "sonner";
import { useTranslation } from "@/context/i18n-context";

const CONTACT_FIELDS = ["address", "city", "state", "country", "zip_code", "phone", "phone2", "email"] as const;

interface ContactFieldsPayload {
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  zip_code?: string | null;
  phone?: string;
  phone2?: string | null;
  email?: string;
}

function extractContactFields(data: Record<string, unknown>) {
  const user: Record<string, unknown> = {};
  const contact: ContactFieldsPayload = {};
  for (const [key, value] of Object.entries(data)) {
    if ((CONTACT_FIELDS as readonly string[]).includes(key)) {
      (contact as Record<string, unknown>)[key] = value;
    } else {
      user[key] = value;
    }
  }
  return { user, contact };
}

type CreateContext = { previousLists: unknown };
type UpdateContext = { previousItem: unknown; previousLists: unknown; id: string | number };
type DeleteContext = UpdateContext;

export const useCommercialUsersMutations = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const create = useMutation<DataResponse, ApiError, CreateData, CreateContext>({
    mutationFn: async (data) => {
      const { user: userPayload, contact: contactPayload } = extractContactFields(data as unknown as Record<string, unknown>);
      const result = await commercialUsersApi.create(userPayload as unknown as CreateData);
      const userId = result.data.id;
      if (Object.values(contactPayload).some(Boolean)) {
        await commercialUserContactInfoApi.create({
          commercial_user_id: userId,
          address: contactPayload.address || "",
          city: contactPayload.city || "",
          state: contactPayload.state || "",
          country: contactPayload.country || "",
          zip_code: contactPayload.zip_code || null,
          phone: contactPayload.phone || "",
          phone2: contactPayload.phone2 || null,
          email: contactPayload.email || "",
        });
      }
      return result;
    },
    onMutate: async (): Promise<CreateContext> => {
      await queryClient.cancelQueries({ queryKey: ["commercial-users"] });
      const previousLists = queryClient.getQueryData<CommercialUsersCollection>(["commercial-users", "list"]);
      return { previousLists };
    },
    onError: (error, _newItem, context) => {
      if (context?.previousLists) {
        queryClient.setQueryData(["commercial-users", "list"], context.previousLists);
      }
      toast.error(t("commercial-users.messages.create_error"), {
        position: "top-right",
        description: error.message,
      });
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["commercial-users"] });
      toast.success(t("commercial-users.messages.create_success"), {
        description: t("commercial-users.messages.name_desc", { name: data.data.attributes.name }),
        position: "top-right",
      });
    },
  });

  const update = useMutation<DataResponse, ApiError, UpdateData, UpdateContext>({
    mutationFn: async ({ id, ...data }: UpdateData) => {
      const { user: userPayload, contact: contactPayload } = extractContactFields(data as unknown as Record<string, unknown>);
      const result = await commercialUsersApi.update(id, userPayload as unknown as Partial<CreateData>);
      const contactId = result.data.attributes.contact_information?.data?.id;
      if (Object.values(contactPayload).some(Boolean)) {
        if (contactId) {
          await commercialUserContactInfoApi.patch(contactId, contactPayload);
        } else {
          await commercialUserContactInfoApi.create({
            commercial_user_id: id,
            address: contactPayload.address || "",
            city: contactPayload.city || "",
            state: contactPayload.state || "",
            country: contactPayload.country || "",
            zip_code: contactPayload.zip_code || null,
            phone: contactPayload.phone || "",
            phone2: contactPayload.phone2 || null,
            email: contactPayload.email || "",
          });
        }
      }
      return result;
    },
    onMutate: async ({ id }: UpdateData): Promise<UpdateContext> => {
      await queryClient.cancelQueries({ queryKey: ["commercial-users"] });
      const previousItem = queryClient.getQueryData(["commercial-users", id]);
      const previousLists = queryClient.getQueryData<CommercialUsersCollection>(["commercial-users", "list"]);
      return { previousItem, previousLists, id: id! };
    },
    onError: (error, _newItem, context) => {
      if (context?.previousLists) {
        queryClient.setQueryData(["commercial-users", "list"], context.previousLists);
      }
      toast.error(t("commercial-users.messages.update_error"), {
        position: "top-right",
        description: error.message,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["commercial-users"] });
      toast.success(t("commercial-users.messages.update_success"), {
        position: "top-right",
      });
    },
  });

  const destroy = useMutation<void, ApiError, number | string, DeleteContext>({
    mutationFn: (id) => commercialUsersApi.delete(id),
    onMutate: async (id): Promise<DeleteContext> => {
      await queryClient.cancelQueries({ queryKey: ["commercial-users"] });
      const previousLists = queryClient.getQueryData<CommercialUsersCollection>(["commercial-users", "list"]);
      const previousItem = queryClient.getQueryData(["commercial-users", id]);

      queryClient.setQueriesData(
        { queryKey: ["commercial-users", "list"], exact: false },
        (oldData: CommercialUsersCollection | undefined) => {
          if (!oldData?.data) return oldData;
          return {
            ...oldData,
            data: oldData.data.filter((item: CommercialUserResource) => item.id !== String(id)),
            meta: {
              ...oldData.meta,
              total: (oldData.meta?.total ?? 1) - 1,
            },
          };
        }
      );
      return { previousLists, previousItem, id };
    },
    onError: (error, _id, context) => {
      if (context?.previousLists) {
        queryClient.setQueryData(["commercial-users", "list"], context.previousLists);
      }
      toast.error(t("commercial-users.messages.delete_error"), {
        position: "top-right",
        description: error.message,
      });
    },
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: ["commercial-users", id] });
      queryClient.invalidateQueries({ queryKey: ["commercial-users"] });
      toast.success(t("commercial-users.messages.delete_success"), {
        position: "top-right",
      });
    },
  });

  const syncFromSiigo = useMutation<void, ApiError>({
    mutationFn: () => commercialUsersApi.syncFromSiigo(),
    onError: (error) => {
      toast.error(t("commercial-users.messages.sync_error"), {
        position: "top-right",
        description: error.message,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["commercial-users"] });
      toast.success(t("commercial-users.messages.sync_success"), {
        description: t("commercial-users.messages.sync_success_desc"),
        position: "top-right",
      });
    },
  });

  return {
    create,
    update,
    destroy,
    syncFromSiigo,
    isLoading: create.isPending || update.isPending || destroy.isPending,
  };
};
