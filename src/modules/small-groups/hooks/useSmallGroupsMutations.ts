import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import { ApiError } from "@/types/Api";
import { smallGroupsApi } from "../api-client/small-groups";
import { CreateSmallGroupData, CreateSmallGroupSessionData, SmallGroupResource, SmallGroupSessionResource, UpdateSmallGroupData, smallGroupKeys } from "../types";

export const useSmallGroupsMutations = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const invalidate = (id?: string | number) => {
    if (id !== undefined) {
      queryClient.invalidateQueries({ queryKey: smallGroupKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: smallGroupKeys.sessions(id) });
    }
    queryClient.invalidateQueries({ queryKey: smallGroupKeys.lists() });
  };

  const create = useMutation<{ data: SmallGroupResource }, ApiError, CreateSmallGroupData>({
    mutationFn: (data) => smallGroupsApi.create(data),
    onError: (e) => toast.error(t("small_groups.messages.create_error"), { description: e.message }),
    onSuccess: () => { toast.success(t("small_groups.messages.create_success")); invalidate(); },
  });

  const update = useMutation<{ data: SmallGroupResource }, ApiError, { id: string | number } & UpdateSmallGroupData>({
    mutationFn: ({ id, ...data }) => smallGroupsApi.update(id, data),
    onError: (e) => toast.error(t("small_groups.messages.update_error"), { description: e.message }),
    onSuccess: (_d, vars) => { toast.success(t("small_groups.messages.update_success")); invalidate(vars.id); },
  });

  const destroy = useMutation<void, ApiError, string | number>({
    mutationFn: (id) => smallGroupsApi.delete(id),
    onError: (e) => toast.error(t("small_groups.messages.delete_error"), { description: e.message }),
    onSuccess: () => { toast.success(t("small_groups.messages.delete_success")); invalidate(); },
  });

  const approveMember = useMutation<{ message?: string }, ApiError, { groupId: string | number; memberId: string | number }>({
    mutationFn: ({ groupId, memberId }) => smallGroupsApi.approveMember(groupId, memberId),
    onError: (e) => toast.error(t("small_groups.messages.approve_error"), { description: e.message }),
    onSuccess: (_d, vars) => { toast.success(t("small_groups.messages.approve_success")); invalidate(vars.groupId); },
  });

  const rejectMember = useMutation<{ message?: string }, ApiError, { groupId: string | number; memberId: string | number }>({
    mutationFn: ({ groupId, memberId }) => smallGroupsApi.rejectMember(groupId, memberId),
    onError: (e) => toast.error(t("small_groups.messages.reject_error"), { description: e.message }),
    onSuccess: (_d, vars) => { toast.success(t("small_groups.messages.reject_success")); invalidate(vars.groupId); },
  });

  const createSession = useMutation<{ data: SmallGroupSessionResource; message?: string }, ApiError, { groupId: string | number } & CreateSmallGroupSessionData>({
    mutationFn: ({ groupId, ...data }) => smallGroupsApi.createSession(groupId, data),
    onError: (e) => toast.error(t("small_groups.messages.session_error"), { description: e.message }),
    onSuccess: (_d, vars) => { toast.success(t("small_groups.messages.session_success")); invalidate(vars.groupId); },
  });

  return {
    create, update, destroy, approveMember, rejectMember, createSession,
    isLoading: create.isPending || update.isPending || destroy.isPending || approveMember.isPending || rejectMember.isPending || createSession.isPending,
  };
};
