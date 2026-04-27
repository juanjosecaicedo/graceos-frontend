import { useMutation, useQueryClient } from "@tanstack/react-query";
import { feedbackApi } from "../api-client/feedbackApi";
import { CreateFeedbackInput, FeedbackItemResponse } from "../types";
import { toast } from "sonner";

export const useFeedbackMutations = () => {
  const queryClient = useQueryClient();

  const create = useMutation<FeedbackItemResponse, Error, CreateFeedbackInput>({
    mutationFn: (data: CreateFeedbackInput) => feedbackApi.create(data),
    onSuccess: () => {
      // Invalidate feedbacks list if it exists in cache
      queryClient.invalidateQueries({ queryKey: ["feedbacks"] });
    },
    onError: (error: Error) => {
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
