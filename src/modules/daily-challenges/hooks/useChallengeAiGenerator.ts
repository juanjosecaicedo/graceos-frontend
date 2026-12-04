import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import { useAiGeneration } from "@/modules/ai/hooks/useAiQueries";
import { ApiError } from "@/types/Api";
import { dailyChallengesApi } from "../api-client/daily-challenges";
import { ChallengeAiGeneration, ChallengeAiInput, ChallengeAiOutput } from "../types";

/**
 * Starts an AI generation of daily challenge questions and follows it until
 * the proposals are ready (or it fails). The server runs it in a queue.
 */
export function useChallengeAiGenerator() {
  const { t } = useTranslation();
  const [generationId, setGenerationId] = useState<string | null>(null);
  const generation = useAiGeneration<ChallengeAiInput, ChallengeAiOutput>(generationId);

  const start = useMutation<{ data: ChallengeAiGeneration }, ApiError, ChallengeAiInput>({
    mutationFn: (input) => dailyChallengesApi.generateWithAi(input),
    onSuccess: (res) => setGenerationId(res.data.id),
    onError: (e) => toast.error(t("daily_challenges.ai.messages.start_error"), { description: e.message }),
  });

  // Until the first poll answers, the POST response already says how it started.
  const attributes = generation.data?.attributes ?? (generationId ? start.data?.data.attributes : undefined);
  const status = start.isPending ? "pending" : attributes?.status ?? null;

  return {
    start: start.mutate,
    generationId,
    status,
    isBusy: status === "pending" || status === "processing",
    generation: attributes ?? null,
    proposals: attributes?.output?.proposals ?? [],
    reset: () => {
      start.reset();
      setGenerationId(null);
    },
  };
}
