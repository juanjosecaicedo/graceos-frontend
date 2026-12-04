"use client";

import { CheckCheckIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";
import { useAcceptProposals } from "../../hooks/useAcceptProposals";
import { ChallengeAiOutput } from "../../types";
import { AiProposalCard } from "./ai-proposal-card";

/** The questions the AI proposed, each waiting for the admin's decision. */
export function AiProposalList({ output }: { output: ChallengeAiOutput }) {
  const { t } = useTranslation();
  const { stateOf, accept, acceptAll, discard, pendingCount } = useAcceptProposals(output.proposals);

  return (
    <section className="flex flex-col gap-4" aria-labelledby="ai-proposals-title">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h2 id="ai-proposals-title" className="text-lg font-semibold">
            {t("daily_challenges.ai.proposals.title", { count: output.proposals.length })}
          </h2>
          <p className="text-sm text-muted-foreground">
            {t("daily_challenges.ai.proposals.description")}
            {output.proposals.length < output.requested &&
              ` ${t("daily_challenges.ai.proposals.fewer", { requested: output.requested, slots: output.free_slots })}`}
          </p>
        </div>
        <Button type="button" variant="outline" disabled={pendingCount === 0} onClick={acceptAll}>
          <CheckCheckIcon data-icon="inline-start" />
          {t("daily_challenges.ai.proposals.accept_all", { count: pendingCount })}
        </Button>
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        {output.proposals.map((proposal, index) => (
          <AiProposalCard
            key={`${proposal.challenge_date}-${proposal.position}`}
            proposal={proposal}
            state={stateOf(index)}
            onAccept={() => accept(index)}
            onDiscard={() => discard(index)}
          />
        ))}
      </div>
    </section>
  );
}
