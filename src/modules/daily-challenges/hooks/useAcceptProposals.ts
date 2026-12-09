import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import { dailyChallengesApi } from "../api-client/daily-challenges";
import { groupCompetitionsApi } from "../api-client/group-competitions";
import { ChallengeProposal, dailyChallengeKeys } from "../types";

export type ProposalState = "pending" | "saving" | "accepted" | "discarded";

/**
 * Turns accepted AI proposals into draft questions through the normal create
 * endpoint, so the module's rules (max per day, positions...) still apply.
 * With a competition, they become questions of its rounds instead.
 * Decisions are keyed by generation, so a new generation starts clean.
 */
export function useAcceptProposals(proposals: ChallengeProposal[], generationId: string | null, competitionId?: string) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [states, setStates] = useState<Record<string, ProposalState>>({});
  const keyOf = (index: number) => `${generationId}:${index}`;
  const stateOf = (index: number): ProposalState => states[keyOf(index)] ?? "pending";
  const mark = (index: number, state: ProposalState) => setStates((prev) => ({ ...prev, [keyOf(index)]: state }));

  const save = async (index: number): Promise<boolean> => {
    mark(index, "saving");
    try {
      const proposal = { ...proposals[index], type: proposals[index].type ?? "choice" };
      await (competitionId
        ? groupCompetitionsApi.createQuestion(competitionId, { ...proposal, round_date: proposal.round_date ?? proposal.challenge_date })
        : dailyChallengesApi.create({ ...proposal, status: "draft" }));
      mark(index, "accepted");
      return true;
    } catch (e) {
      mark(index, "pending");
      toast.error(t("daily_challenges.ai.messages.accept_error"), { description: e instanceof Error ? e.message : "" });
      return false;
    }
  };

  const refresh = () => queryClient.invalidateQueries({ queryKey: dailyChallengeKeys.all });

  const accept = async (index: number) => {
    if (await save(index)) {
      toast.success(t("daily_challenges.ai.messages.accepted_one"));
      refresh();
    }
  };

  const acceptAll = async () => {
    let saved = 0;
    for (const index of proposals.keys()) {
      if (stateOf(index) === "pending" && (await save(index))) saved++;
    }
    if (saved > 0) {
      toast.success(t("daily_challenges.ai.messages.accepted_many", { count: saved }));
      refresh();
    }
  };

  const count = (state: ProposalState) => proposals.filter((_, index) => stateOf(index) === state).length;

  return {
    stateOf,
    accept,
    acceptAll,
    discard: (index: number) => mark(index, "discarded"),
    counts: { pending: count("pending"), accepted: count("accepted"), discarded: count("discarded"), saving: count("saving") },
  };
}

export type ProposalReview = ReturnType<typeof useAcceptProposals>;
