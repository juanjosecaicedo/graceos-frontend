"use client";

import { CheckCheckIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DrawerClose, DrawerFooter } from "@/components/ui/drawer";
import { Spinner } from "@/components/ui/spinner";
import { useTranslation } from "@/context/i18n-context";
import { ProposalReview } from "../../hooks/useAcceptProposals";

/** Sticky footer of the drawer: review progress and the bulk action. */
export function AiReviewFooter({ review, total }: { review: ProposalReview; total: number }) {
  const { t } = useTranslation();
  const { pending, accepted, discarded, saving } = review.counts;

  return (
    <DrawerFooter className="flex-row flex-wrap items-center gap-3 border-t bg-muted/30 px-4 py-3 pt-3 sm:px-8">
      <p className="mr-auto text-sm text-muted-foreground" aria-live="polite">
        {t("daily_challenges.ai.review.progress", { accepted, discarded, total })}
      </p>
      <DrawerClose render={<Button variant="ghost" />}>{t("daily_challenges.ai.close")}</DrawerClose>
      <Button type="button" disabled={pending === 0 || saving > 0} onClick={review.acceptAll}>
        {saving > 0 ? <Spinner data-icon="inline-start" /> : <CheckCheckIcon data-icon="inline-start" />}
        {t("daily_challenges.ai.proposals.accept_all", { count: pending })}
      </Button>
    </DrawerFooter>
  );
}
