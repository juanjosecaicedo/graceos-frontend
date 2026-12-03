import { useMutation, useQueryClient } from "@tanstack/react-query";
import { feedbackApi } from "../api-client/feedbackApi";
import { CreateFeedbackInput, FeedbackResponse } from "../types";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";

export const useFeedbackMutations = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  const create = useMutation<FeedbackResponse, Error, CreateFeedbackInput>({
    mutationFn: (data) => feedbackApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["feedbacks"] });
    },
    onError: (error) => {
      toast.error(t("feedback.messages.send_error"), {
        description: error.message,
        position: "top-right",
      });
    },
  });

  return {
    create,
    isPending: create.isPending,
  };
};
