import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import { MemberAvatarApi } from "@/modules/members/api-client/member-avatar";
import type { UpdateMemberAvatarData } from "@/modules/members/types/avatar";
import type { MemberResource } from "@/modules/members/types/members";
import type { ApiError } from "@/types/Api";

type Response = { data: MemberResource; message?: string };
type Context = { previous?: { data: MemberResource } };

export const useMemberAvatarMutations = (memberId: string | number) => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const showKey = ["members", "show", memberId];

  const settle = {
    onSuccess: (res: Response) => {
      queryClient.setQueryData(showKey, { data: res.data });
      queryClient.invalidateQueries({ queryKey: ["members"] });
      toast.success(res.message || t("members.avatar.messages.updated"));
    },
  };
  const fail = (error: ApiError, _vars: unknown, ctx?: Context) => {
    if (ctx?.previous) queryClient.setQueryData(showKey, ctx.previous);
    toast.error(t("members.avatar.messages.error"), { description: error.message });
  };

  const update = useMutation<Response, ApiError, UpdateMemberAvatarData & { preview_url?: string | null }, Context>({
    mutationFn: ({ avatar_type, avatar_preset, color }) => MemberAvatarApi.update(memberId, { avatar_type, avatar_preset, color }),
    onMutate: async ({ avatar_type, avatar_preset, preview_url }) => {
      await queryClient.cancelQueries({ queryKey: showKey });
      const previous = queryClient.getQueryData<{ data: MemberResource }>(showKey);
      if (previous) {
        const attributes = { ...previous.data.attributes, avatar_type, avatar_preset: avatar_preset ?? null, avatar_url: preview_url ?? null };
        queryClient.setQueryData(showKey, { data: { ...previous.data, attributes } });
      }
      return { previous };
    },
    onError: fail,
    ...settle,
  });

  const uploadPhoto = useMutation<Response, ApiError, File, Context>({
    mutationFn: (photo) => MemberAvatarApi.uploadPhoto(memberId, photo),
    onError: fail,
    ...settle,
  });

  const remove = useMutation<Response, ApiError, void, Context>({
    mutationFn: () => MemberAvatarApi.remove(memberId),
    onError: fail,
    ...settle,
  });

  return { update, uploadPhoto, remove };
};
