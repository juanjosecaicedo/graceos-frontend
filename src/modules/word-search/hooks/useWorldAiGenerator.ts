import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import { useAiGeneration } from "@/modules/ai/hooks/useAiQueries";
import { ApiError } from "@/types/Api";
import { wordSearchWorldsApi } from "../api-client/worlds";
import { WordSearchAiGeneration, WordSearchAiInput, WordSearchAiOutput, WordSearchAiProposal } from "../types";

/**
 * Starts an AI generation of a world's levels, follows it until it finishes
 * and keeps the proposals the admin has not removed.
 */
export function useWorldAiGenerator() {
  const { t } = useTranslation();
  const [generationId, setGenerationId] = useState<string | null>(null);
  const [removed, setRemoved] = useState<number[]>([]);
  const generation = useAiGeneration<WordSearchAiInput, WordSearchAiOutput>(generationId);
  const status = generation.data?.attributes.status;
  const output = generation.data?.attributes.output;
  // Levels show up as each part of the world finishes, not only at the end.
  const proposals: WordSearchAiProposal[] = (output?.proposals ?? []).filter((p) => !removed.includes(p.number));
  const partsDone = output ? Object.keys(output.chunks ?? {}).length : 0;

  const start = useMutation<{ data: WordSearchAiGeneration }, ApiError, WordSearchAiInput>({
    mutationFn: (data) => wordSearchWorldsApi.generateWithAi(data),
    onMutate: () => setRemoved([]),
    onSuccess: (res) => setGenerationId(res.data.id),
    onError: (e) => toast.error(t("word_search.ai.messages.start_error"), { description: e.message }),
  });

  return {
    start,
    generation: generation.data,
    isRunning: start.isPending || status === "pending" || status === "processing",
    // Until the themes are planned no part has started: total 0 shows the planning message.
    progress: { done: partsDone, total: output?.outline ? output.chunks_total : 0 },
    proposals,
    remove: (number: number) => setRemoved((list) => [...list, number]),
  };
}
