import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import { ApiError } from "@/types/Api";
import { newsEngagementApi } from "../api-client/news-engagement";
import { PostNewsCommentData } from "../types";
import { newsKeys } from "../types/news-keys";

export function useNewsCommentMutations(news_id: string) {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const onError = (error: ApiError) => {
    toast.error(t("news.comments.error"), { description: error.message });
  };
  const refreshThread = () => queryClient.invalidateQueries({ queryKey: newsKeys.comments(news_id) });
  // Totals of the feed and the pending list also change.
  const refreshAll = () => queryClient.invalidateQueries({ queryKey: newsKeys.all });

  const post = useMutation<unknown, ApiError, PostNewsCommentData>({
    mutationFn: (data) => newsEngagementApi.postComment(news_id, data),
    onError,
    onSuccess: refreshAll,
  });

  const hide = useMutation<unknown, ApiError, { id: number; hidden: boolean }>({
    mutationFn: ({ id, hidden }) => newsEngagementApi.setCommentHidden(news_id, id, hidden),
    onError,
    onSuccess: refreshAll,
  });

  const remove = useMutation<unknown, ApiError, number>({
    mutationFn: (id) => newsEngagementApi.removeComment(news_id, id),
    onError,
    onSuccess: () => {
      toast.success(t("news.comments.deleted"));
      return refreshAll();
    },
  });

  const like = useMutation<unknown, ApiError, { id: number; liked: boolean }>({
    mutationFn: ({ id, liked }) => newsEngagementApi.setCommentLiked(news_id, id, liked),
    onError,
    onSuccess: refreshThread,
  });

  return { post, hide, remove, like };
}

export type NewsCommentMutations = ReturnType<typeof useNewsCommentMutations>;
