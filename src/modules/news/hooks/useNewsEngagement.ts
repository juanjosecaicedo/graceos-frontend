import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import { ApiError } from "@/types/Api";
import { newsEngagementApi } from "../api-client/news-engagement";
import { NewsAttributes, NewsEngagement } from "../types";
import { newsKeys } from "../types/news-keys";
import { patchCachedNews } from "../utils/news-cache";

type Toggle = { id: string; on: boolean };

/** Like, save, share and open/close comments. The feed changes before the server answers. */
export function useNewsEngagement() {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const patch = (id: string, change: (a: NewsAttributes) => Partial<NewsAttributes>) =>
    patchCachedNews(queryClient, id, change);
  const confirm = (response: { data: NewsEngagement }, { id }: { id: string }) => patch(id, () => response.data);
  const fail = (error: ApiError, undo: () => void) => {
    undo();
    toast.error(t("news.social.action_error"), { description: error.message });
  };
  const likedPatch = (on: boolean) => (a: NewsAttributes) =>
    a.is_liked === on ? {} : { is_liked: on, likes_count: a.likes_count + (on ? 1 : -1) };

  const like = useMutation<{ data: NewsEngagement }, ApiError, Toggle>({
    mutationFn: ({ id, on }) => newsEngagementApi.setLiked(id, on),
    onMutate: ({ id, on }) => patch(id, likedPatch(on)),
    onError: (error, { id, on }) => fail(error, () => patch(id, likedPatch(!on))),
    onSuccess: (response, variables) => {
      confirm(response, variables);
      queryClient.invalidateQueries({ queryKey: newsKeys.summary() });
    },
  });

  const save = useMutation<{ data: NewsEngagement }, ApiError, Toggle>({
    mutationFn: ({ id, on }) => newsEngagementApi.setSaved(id, on),
    onMutate: ({ id, on }) => patch(id, () => ({ is_saved: on })),
    onError: (error, { id, on }) => fail(error, () => patch(id, () => ({ is_saved: !on }))),
    onSuccess: (response, variables) => {
      confirm(response, variables);
      toast.success(t(variables.on ? "news.social.saved_success" : "news.social.unsaved_success"));
      queryClient.invalidateQueries({ queryKey: newsKeys.summary() });
      queryClient.invalidateQueries({
        predicate: ({ queryKey }) => queryKey[1] === "infinite" && Boolean((queryKey[2] as { saved?: number })?.saved),
      });
    },
  });

  const share = useMutation<{ data: NewsEngagement }, ApiError, { id: string }>({
    mutationFn: ({ id }) => newsEngagementApi.share(id),
    onSuccess: confirm,
  });

  const comments_setting = useMutation<{ data: { comments_enabled: boolean } }, ApiError, Toggle>({
    mutationFn: ({ id, on }) => newsEngagementApi.setCommentsEnabled(id, on),
    onError: (error) => fail(error, () => {}),
    onSuccess: ({ data }, { id }) => {
      patch(id, () => data);
      toast.success(t(data.comments_enabled ? "news.comments.opened" : "news.comments.closed_success"));
      queryClient.invalidateQueries({ queryKey: newsKeys.summary() });
    },
  });

  return { like, save, share, comments_setting };
}
