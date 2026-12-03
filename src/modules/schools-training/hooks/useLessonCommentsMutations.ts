import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import { ApiError } from "@/types/Api";
import { lessonCommentsApi } from "../api-client/lesson-comments";
import { LessonComment, LessonCommentsResponse, lessonCommentKeys, ModerateLessonCommentData, ReplyLessonCommentData } from "../types";

type Snapshot = [readonly unknown[], LessonCommentsResponse | undefined][];

/** Reply as staff, moderate (pin, resolve, hide) and delete lesson comments. */
export const useLessonCommentsMutations = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const toastOpts = { position: "top-right" as const };
  const invalidate = () => queryClient.invalidateQueries({ queryKey: lessonCommentKeys.all });
  const fail = (e: ApiError) => toast.error(t("schools.discussion.messages.error"), { ...toastOpts, description: e.message });

  const reply = useMutation<{ data: LessonComment }, ApiError, ReplyLessonCommentData>({
    mutationFn: (data) => lessonCommentsApi.reply(data),
    onError: fail,
    onSuccess: () => { toast.success(t("schools.discussion.messages.reply_success"), toastOpts); invalidate(); },
  });

  const moderate = useMutation<{ data: LessonComment }, ApiError, { id: number; data: ModerateLessonCommentData }, { previous: Snapshot }>({
    mutationFn: ({ id, data }) => lessonCommentsApi.moderate(id, data),
    onMutate: async ({ id, data }) => {
      await queryClient.cancelQueries({ queryKey: lessonCommentKeys.lists() });
      const previous = queryClient.getQueriesData<LessonCommentsResponse>({ queryKey: lessonCommentKeys.lists() });
      const patch = (c: LessonComment): LessonComment => (c.id !== id ? c : {
        ...c,
        ...(data.is_pinned !== undefined && { is_pinned: data.is_pinned }),
        ...(data.is_resolved !== undefined && { is_resolved: data.is_resolved }),
        ...(data.is_hidden !== undefined && { is_hidden: data.is_hidden }),
      });
      queryClient.setQueriesData<LessonCommentsResponse>({ queryKey: lessonCommentKeys.lists() }, (old) =>
        old ? { ...old, data: old.data.map(patch) } : old,
      );
      return { previous };
    },
    onError: (e, _v, context) => {
      context?.previous.forEach(([key, data]) => queryClient.setQueryData(key, data));
      fail(e);
    },
    onSuccess: () => { toast.success(t("schools.discussion.messages.updated"), toastOpts); invalidate(); },
  });

  const remove = useMutation<void, ApiError, number>({
    mutationFn: (id) => lessonCommentsApi.remove(id),
    onError: fail,
    onSuccess: () => { toast.success(t("schools.discussion.messages.deleted"), toastOpts); invalidate(); },
  });

  return { reply, moderate, remove };
};
