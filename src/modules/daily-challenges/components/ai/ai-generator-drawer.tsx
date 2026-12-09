"use client";

import { SparklesIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent, DrawerTrigger } from "@/components/ui/drawer";
import { useTranslation } from "@/context/i18n-context";
import { useAiStatus } from "@/modules/ai/hooks/useAiQueries";
import { useAcceptProposals } from "../../hooks/useAcceptProposals";
import { useChallengeAiGenerator } from "../../hooks/useChallengeAiGenerator";
import { AiGeneratorBody } from "./ai-generator-body";
import { AiGeneratorHeader } from "./ai-generator-header";
import { AiReviewFooter } from "./ai-review-footer";

/**
 * "Generate with AI" button and the side drawer it opens. The generation and
 * the review decisions live here, outside the drawer content, so closing the
 * drawer while the AI works (or mid-review) loses nothing.
 */
interface Props {
  /** Fills the rounds of this competition instead of the daily challenge. */
  competition?: { id: string; startsOn: string };
  label?: string;
}

export function AiGeneratorDrawer({ competition, label }: Props = {}) {
  const { t } = useTranslation();
  const { data: status } = useAiStatus();
  const generator = useChallengeAiGenerator();
  const review = useAcceptProposals(generator.proposals, generator.generationId, competition?.id);

  if (!status?.features.daily_challenges) return null;

  return (
    <Drawer swipeDirection="right">
      <DrawerTrigger render={<Button variant="outline" />}>
        <SparklesIcon data-icon="inline-start" />
        {label ?? t("daily_challenges.ai.button")}
      </DrawerTrigger>
      <DrawerContent className="data-[swipe-axis=x]:[--drawer-content-width:100%] data-[swipe-axis=x]:sm:[--drawer-content-width:min(52rem,calc(100vw-3rem))]">
        <AiGeneratorHeader />
        <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-4 py-6 sm:px-8">
          <AiGeneratorBody generator={generator} review={review} competition={competition} />
        </div>
        {generator.proposals.length > 0 && <AiReviewFooter review={review} total={generator.proposals.length} />}
      </DrawerContent>
    </Drawer>
  );
}
