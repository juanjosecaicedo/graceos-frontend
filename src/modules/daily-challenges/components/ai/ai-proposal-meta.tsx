"use client";

import { CalendarDaysIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useTranslation } from "@/context/i18n-context";
import { useBibleBooks } from "@/modules/daily-verses/hooks/useBibleBooks";
import { ChallengeProposal } from "../../types";

/** Day, position, difficulty and Bible reference of a proposal. */
export function AiProposalMeta({ proposal, label }: { proposal: ChallengeProposal; label: string }) {
  const { t } = useTranslation();
  const { data: books } = useBibleBooks();
  const book = books?.data.find((b) => b.value === proposal.reference_book)?.label ?? proposal.reference_book;
  const verses = proposal.reference_verses ? `:${proposal.reference_verses}` : "";
  const reference = book ? `${book} ${proposal.reference_chapter ?? ""}${verses}`.trim() : null;

  return (
    <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
      <span className="font-medium text-foreground">{label}</span>
      <span className="flex items-center gap-1">
        <CalendarDaysIcon className="size-3.5" aria-hidden="true" />
        {t("daily_challenges.ai.proposal.slot", { date: proposal.challenge_date, position: proposal.position })}
      </span>
      <Badge variant="secondary">{t(`daily_challenges.difficulty.${proposal.difficulty}`)}</Badge>
      {reference && <Badge variant="outline">{reference}</Badge>}
    </div>
  );
}
