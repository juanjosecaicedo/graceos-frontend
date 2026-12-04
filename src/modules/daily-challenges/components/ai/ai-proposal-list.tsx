"use client";

import { useTranslation } from "@/context/i18n-context";
import { ProposalReview } from "../../hooks/useAcceptProposals";
import { ChallengeAiOutput } from "../../types";
import { AiProposalCard } from "./ai-proposal-card";

/** The questions the AI proposed, one under the other for comfortable reading. */
export function AiProposalList({ output, review }: { output: ChallengeAiOutput; review: ProposalReview }) {
  const { t } = useTranslation();
  const total = output.proposals.length;

  return (
    <section className="flex flex-col gap-4" aria-labelledby="ai-proposals-title">
      <div className="flex flex-col gap-1">
        <h2 id="ai-proposals-title" className="text-base font-semibold">
          {t("daily_challenges.ai.proposals.title", { count: total })}
        </h2>
        <p className="text-sm text-pretty text-muted-foreground">
          {t("daily_challenges.ai.proposals.description")}
          {total < output.requested &&
            ` ${t("daily_challenges.ai.proposals.fewer", { requested: output.requested, slots: output.free_slots })}`}
        </p>
        {Boolean(output.duplicates) && (
          <p className="text-xs text-muted-foreground">
            {t("daily_challenges.ai.proposals.duplicates", { count: output.duplicates ?? 0, checked: output.existing_checked ?? 0 })}
          </p>
        )}
      </div>
      <ol className="flex flex-col gap-4">
        {output.proposals.map((proposal, index) => (
          <li key={`${proposal.challenge_date}-${proposal.position}`}>
            <AiProposalCard
              number={index + 1}
              total={total}
              proposal={proposal}
              state={review.stateOf(index)}
              onAccept={() => review.accept(index)}
              onDiscard={() => review.discard(index)}
            />
          </li>
        ))}
      </ol>
    </section>
  );
}
