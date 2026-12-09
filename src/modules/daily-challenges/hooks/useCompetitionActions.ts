import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import { ApiError } from "@/types/Api";
import { groupCompetitionsApi } from "../api-client/group-competitions";
import { CompetitionCandidatesResponse, dailyChallengeKeys } from "../types";

/** Publishing, the promotional image and removing an application. */
export const useCompetitionActions = (id: string) => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const refresh = () => queryClient.invalidateQueries({ queryKey: dailyChallengeKeys.competitions() });
  const fail = (key: string) => (e: ApiError) => toast.error(t(`daily_challenges.competitions.messages.${key}`), { description: e.message });

  const publish = useMutation<unknown, ApiError, void>({
    mutationFn: () => groupCompetitionsApi.publish(id),
    onError: fail("publish_error"),
    onSuccess: () => { toast.success(t("daily_challenges.competitions.messages.publish_success")); refresh(); },
  });

  const uploadImage = useMutation<unknown, ApiError, File>({
    mutationFn: (file) => groupCompetitionsApi.uploadImage(id, file),
    onError: fail("image_error"),
    onSuccess: () => { toast.success(t("daily_challenges.competitions.messages.image_success")); refresh(); },
  });

  const deleteImage = useMutation<unknown, ApiError, void>({
    mutationFn: () => groupCompetitionsApi.deleteImage(id),
    onError: fail("image_error"),
    onSuccess: refresh,
  });

  const removeCandidate = useMutation<unknown, ApiError, number, { previous: [readonly unknown[], CompetitionCandidatesResponse | undefined][] }>({
    mutationFn: (candidateId) => groupCompetitionsApi.removeCandidate(id, candidateId),
    onMutate: async (candidateId) => {
      const key = [...dailyChallengeKeys.competition(id), "candidates"];
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueriesData<CompetitionCandidatesResponse>({ queryKey: key });
      queryClient.setQueriesData<CompetitionCandidatesResponse>({ queryKey: key }, (old) =>
        old ? { data: { ...old.data, candidates: old.data.candidates.filter((c) => c.id !== candidateId) } } : old,
      );
      return { previous };
    },
    onError: (e, _id, context) => {
      context?.previous.forEach(([key, data]) => queryClient.setQueryData(key, data));
      fail("remove_error")(e);
    },
    onSuccess: () => { toast.success(t("daily_challenges.competitions.messages.remove_success")); refresh(); },
  });

  return { publish, uploadImage, deleteImage, removeCandidate };
};
