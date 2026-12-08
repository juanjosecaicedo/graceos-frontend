"use client";

import { AlertTriangle } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import { ChallengeProposal } from "../../types";
import { splitPassage } from "../form/passage/passage-words";

/** A proposed passage with its hidden words marked and the decoy words. */
export function AiProposalPassage({ proposal }: { proposal: ChallengeProposal }) {
  const { t } = useTranslation();
  const words = splitPassage(proposal.passage_text ?? "");
  const hidden = new Set(proposal.passage_blanks ?? []);
  const distractors = proposal.passage_distractors ?? [];

  return (
    <div className="flex flex-col gap-3">
      <p className="rounded-md border p-3 text-[15px] leading-7">
        {words.map((word, index) => (
          <span key={index}>
            {hidden.has(index)
              ? <mark className="rounded bg-primary/10 px-1 font-semibold text-primary">{word}</mark>
              : word}{" "}
          </span>
        ))}
        {proposal.passage_version && (
          <span className="block pt-1 text-xs text-muted-foreground">{proposal.passage_version}</span>
        )}
      </p>
      {distractors.length > 0 && (
        <p className="text-sm text-muted-foreground">
          {t("daily_challenges.ai.proposal.distractors", { words: distractors.join(" · ") })}
        </p>
      )}
      <p className="flex gap-2 text-xs text-muted-foreground">
        <AlertTriangle className="size-4 shrink-0" aria-hidden="true" />
        {t("daily_challenges.ai.proposal.check_passage")}
      </p>
    </div>
  );
}
