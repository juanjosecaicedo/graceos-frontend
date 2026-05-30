import { useMutation, useQueryClient } from "@tanstack/react-query";
import { feedbackApi } from "../api-client/feedbackApi";
import { CreateFeedbackInput, FeedbackResponse } from "../types";
import { toast } from "sonner";

export const useFeedbackMutations = () => {
  const queryClient = useQueryClient();

  const create = useMutation<FeedbackResponse, Error, CreateFeedbackInput>({
    mutationFn: (data) => feedbackApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["feedbacks"] });
    },
    onError: (error) => {
      toast.error("No se pudo enviar el feedback", {
        description: error.message,
      });
    },
  });

  return {
    create,
    isPending: create.isPending,
  };
};
