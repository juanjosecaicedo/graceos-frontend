import { useQuery } from "@tanstack/react-query";
import { aiApi } from "../api-client/ai";
import { AiGenerationResource, aiKeys } from "../types";

const POLL_MS = 2000;

export function useAiSettings() {
  return useQuery({
    queryKey: aiKeys.settings(),
    queryFn: () => aiApi.getSettings(),
    select: (res) => res.data,
  });
}

/** Whether AI can be used, so screens can show or hide their AI actions. */
export function useAiStatus(enabled = true) {
  return useQuery({
    queryKey: aiKeys.status(),
    queryFn: () => aiApi.getStatus(),
    select: (res) => res.data,
    staleTime: 60_000,
    enabled,
  });
}

/**
 * Follows an AI generation until it finishes. Generations run in a queue on the
 * server, so the screen polls instead of holding a request open.
 */
export function useAiGeneration<TInput, TOutput>(id: string | null) {
  return useQuery({
    queryKey: aiKeys.generation(id ?? "none"),
    queryFn: () => aiApi.getGeneration<TInput, TOutput>(id as string),
    enabled: Boolean(id),
    select: (res): AiGenerationResource<TInput, TOutput> => res.data,
    refetchInterval: (query) => {
      const status = query.state.data?.data.attributes.status;
      return status === "completed" || status === "failed" ? false : POLL_MS;
    },
  });
}
