import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import { ApiError } from "@/types/Api";
import { groupCompetitionsApi } from "../api-client/group-competitions";
import { CompetitionRoundsResponse, SaveCompetitionQuestionData, dailyChallengeKeys } from "../types";

/** Create, edit and delete the questions of a competition's rounds. */
export const useCompetitionQuestionMutations = (id: string) => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const key = dailyChallengeKeys.competitionRounds(id);
  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: key });
    queryClient.invalidateQueries({ queryKey: dailyChallengeKeys.competition(id) });
  };
  const fail = (e: ApiError) => toast.error(t("daily_challenges.competitions.messages.question_error"), { description: e.message });

  const create = useMutation<unknown, ApiError, Partial<SaveCompetitionQuestionData>>({
    mutationFn: (data) => groupCompetitionsApi.createQuestion(id, data),
    onError: fail,
    onSuccess: () => { toast.success(t("daily_challenges.competitions.messages.question_saved")); refresh(); },
  });

  const update = useMutation<unknown, ApiError, { questionId: number } & Partial<SaveCompetitionQuestionData>>({
    mutationFn: ({ questionId, ...data }) => groupCompetitionsApi.updateQuestion(id, questionId, data),
    onError: fail,
    onSuccess: () => { toast.success(t("daily_challenges.competitions.messages.question_saved")); refresh(); },
  });

  const destroy = useMutation<unknown, ApiError, number, { previous?: CompetitionRoundsResponse }>({
    mutationFn: (questionId) => groupCompetitionsApi.deleteQuestion(id, questionId),
    onMutate: async (questionId) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<CompetitionRoundsResponse>(key);
      queryClient.setQueryData<CompetitionRoundsResponse>(key, (old) => old && {
        data: { ...old.data, rounds: old.data.rounds.map((r) => ({ ...r, questions: r.questions.filter((q) => q.id !== questionId) })) },
      });
      return { previous };
    },
    onError: (e, _id, context) => { if (context?.previous) queryClient.setQueryData(key, context.previous); fail(e); },
    onSuccess: () => { toast.success(t("daily_challenges.competitions.messages.question_deleted")); refresh(); },
  });

  return { create, update, destroy };
};
