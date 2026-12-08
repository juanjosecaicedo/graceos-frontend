"use client";

import { BookOpenIcon, CheckIcon, CircleCheckIcon, XIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { useTranslation } from "@/context/i18n-context";
import { OPTION_LETTERS } from "../../validations";
import { ChallengeProposal } from "../../types";
import { ProposalState } from "../../hooks/useAcceptProposals";
import { AiProposalMeta } from "./ai-proposal-meta";
import { AiProposalPassage } from "./ai-proposal-passage";

interface Props {
  number: number;
  total: number;
  proposal: ChallengeProposal;
  state: ProposalState;
  onAccept: () => void;
  onDiscard: () => void;
}

/** AI Elements "Confirmation": the admin approves or rejects each proposed question. */
export function AiProposalCard({ number, total, proposal, state, onAccept, onDiscard }: Props) {
  const { t } = useTranslation();
  const settled = state === "accepted" || state === "discarded";

  return (
    <Card data-state={state} className="gap-3 transition-opacity data-[state=discarded]:opacity-50">
      <CardHeader className="gap-2">
        <AiProposalMeta proposal={proposal} label={t("daily_challenges.ai.proposal.number", { number, total })} />
        <CardTitle className="text-base leading-relaxed text-pretty sm:text-lg">{proposal.question}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {proposal.type === "passage" ? <AiProposalPassage proposal={proposal} /> : (
        <ol className="grid gap-1.5 sm:grid-cols-2">
          {(proposal.options ?? []).map((option, index) => (
            <li
              key={OPTION_LETTERS[index]}
              data-correct={option.is_correct}
              className="flex items-start gap-2 rounded-md border px-3 py-2 text-sm data-[correct=true]:border-primary data-[correct=true]:bg-primary/5"
            >
              <span className="font-semibold text-muted-foreground">{OPTION_LETTERS[index]}</span>
              <span className="flex-1">{option.text}</span>
              {option.is_correct && <CircleCheckIcon className="size-4 shrink-0 text-primary" aria-label={t("daily_challenges.ai.proposal.correct")} />}
            </li>
          ))}
        </ol>
        )}
        {proposal.explanation && (
          <p className="flex gap-2 rounded-md bg-muted/50 p-3 text-sm leading-relaxed text-muted-foreground">
            <BookOpenIcon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {proposal.explanation}
          </p>
        )}
      </CardContent>
      <CardFooter className="justify-end gap-2 border-t pt-4">
        {settled ? (
          <Badge variant={state === "accepted" ? "default" : "outline"}>
            {t(`daily_challenges.ai.proposal.${state}`)}
          </Badge>
        ) : (
          <>
            <Button type="button" variant="ghost" size="sm" onClick={onDiscard} disabled={state === "saving"}>
              <XIcon data-icon="inline-start" />
              {t("daily_challenges.ai.proposal.discard")}
            </Button>
            <Button type="button" size="sm" onClick={onAccept} disabled={state === "saving"}>
              {state === "saving" ? <Spinner data-icon="inline-start" /> : <CheckIcon data-icon="inline-start" />}
              {t("daily_challenges.ai.proposal.accept")}
            </Button>
          </>
        )}
      </CardFooter>
    </Card>
  );
}
