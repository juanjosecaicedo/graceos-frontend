import { useMutation, useQueryClient } from "@tanstack/react-query";
import { MembersApi } from "@/modules/members/api-client/members";
import { ApiError } from "@/types/Api";
import { CreateData, MemberResource, MembersCollection, UpdateData, VisitorCreateData } from "@/modules/members/types/members";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import {
  CreateContext,
  DeleteContext,
  optimisticCreateMember,
  optimisticUpdateMember,
  rollbackMemberLists,
  UpdateContext,
} from "./memberCacheHelpers";

export const useMembersMutations = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const showError = (key: string, message?: string) => toast.error(t(key), { position: "top-right", description: message });
  const showNameSuccess = (key: string, first?: string, last?: string) =>
    toast.success(t(key), { description: t("members.messages.name_desc", { name: `${first ?? ""} ${last ?? ""}`.trim() }), position: "top-right" });

  const create = useMutation<{ data: MemberResource }, ApiError, CreateData, CreateContext>({
    mutationFn: (data) => MembersApi.create(data),
    onMutate: (newItem) => optimisticCreateMember(queryClient, newItem as never),
    onError: (error, _item, ctx) => {
      rollbackMemberLists(queryClient, ctx?.previousLists);
      showError("members.messages.create_error", error.message);
    },
    onSuccess: (res, newItem) => {
      showNameSuccess("members.messages.create_success", newItem.first_name, newItem.last_name);
      queryClient.invalidateQueries({ queryKey: ["members"] });
      const churchId = res?.data?.attributes?.church_id ?? newItem.church_id;
      if (churchId) queryClient.invalidateQueries({ queryKey: ["teams", "available-members", churchId] });
    },
  });

  const update = useMutation<{ data: MemberResource }, ApiError, UpdateData, UpdateContext>({
    mutationFn: ({ id, ...data }) => MembersApi.update(id, data),
    onMutate: (payload) => optimisticUpdateMember(queryClient, payload),
    onError: (error, _item, ctx) => {
      rollbackMemberLists(queryClient, ctx?.previousLists);
      if (ctx?.previousItem) queryClient.setQueryData(["members", "show", ctx.id], ctx.previousItem);
      showError("members.messages.update_error", error.message);
    },
    onSuccess: (_res, newItem) => {
      showNameSuccess("members.messages.update_success", newItem.first_name, newItem.last_name);
      queryClient.invalidateQueries({ queryKey: ["members"] });
      queryClient.invalidateQueries({ queryKey: ["teams", "available-members", newItem.church_id] });
    },
  });

  const destroy = useMutation<void, ApiError, number | string, DeleteContext>({
    mutationFn: (id) => MembersApi.delete(id),
    onError: (error) => showError("members.messages.delete_error", error.message),
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: ["members", "show", id] });
      queryClient.invalidateQueries({ queryKey: ["members"] });
      toast.success(t("members.messages.delete_success"), { position: "top-right" });
    },
  });

  const createVisitor = useMutation<{ data: { data: MemberResource } }, ApiError, VisitorCreateData, CreateContext>({
    mutationFn: (data) => MembersApi.createVisitor(data),
    onMutate: (newItem) => optimisticCreateMember(queryClient, newItem as never),
    onError: (error, _item, ctx) => {
      rollbackMemberLists(queryClient, ctx?.previousLists);
      showError("members.messages.create_error", error.message);
    },
    onSuccess: (_data, newItem) => {
      showNameSuccess("members.messages.create_success", newItem.first_name, newItem.last_name);
      queryClient.invalidateQueries({ queryKey: ["members"] });
    },
  });

  const convertToMember = useMutation<{ data: MemberResource; message?: string }, ApiError, string | number>({
    mutationFn: (id) => MembersApi.convertToMember(id),
    onSuccess: () => {
      toast.success(t("members.visitors.messages.convert_success"), { position: "top-right" });
      queryClient.invalidateQueries({ queryKey: ["members"] });
    },
    onError: (error) => showError("members.visitors.messages.convert_error", error.message),
  });

  return {
    create,
    update,
    destroy,
    createVisitor,
    convertToMember,
    isLoading: create.isPending || update.isPending || destroy.isPending || convertToMember.isPending,
  };
};

export type { MembersCollection };
