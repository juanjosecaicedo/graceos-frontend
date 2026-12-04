"use client";

import { useSession } from "next-auth/react";
import { CircleAlertIcon } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useTranslation } from "@/context/i18n-context";
import { ProposalReview } from "../../hooks/useAcceptProposals";
import { useChallengeAiGenerator } from "../../hooks/useChallengeAiGenerator";
import { AiGenerationTrace } from "./ai-generation-trace";
import { AiPromptForm } from "./ai-prompt-form";
import { AiProposalList } from "./ai-proposal-list";

interface Props {
  generator: ReturnType<typeof useChallengeAiGenerator>;
  review: ProposalReview;
}

/** Scrollable part of the drawer: prompt, progress and the proposals to review. */
export function AiGeneratorBody({ generator, review }: Props) {
  const { t } = useTranslation();
  const { data: session } = useSession();
  const { generation } = generator;

  return (
    <>
      <AiPromptForm
        isSystem={Boolean(session?.user?.is_system)}
        isBusy={generator.isBusy}
        onSubmit={(input) => {
          generator.reset();
          generator.start(input);
        }}
      />

      {generator.status && <AiGenerationTrace status={generator.status} durationMs={generation?.duration_ms} />}

      {generation?.status === "failed" && (
        <Alert variant="destructive">
          <CircleAlertIcon />
          <AlertTitle>{t("daily_challenges.ai.messages.failed_title")}</AlertTitle>
          <AlertDescription>{generation.error_message}</AlertDescription>
        </Alert>
      )}

      {generation?.status === "completed" && generation.output && (
        generation.output.proposals.length > 0
          ? <AiProposalList output={generation.output} review={review} />
          : (
            <Alert>
              <CircleAlertIcon />
              <AlertTitle>{t("daily_challenges.ai.messages.empty_title")}</AlertTitle>
              <AlertDescription>{t("daily_challenges.ai.messages.empty_description")}</AlertDescription>
            </Alert>
          )
      )}
    </>
  );
}
