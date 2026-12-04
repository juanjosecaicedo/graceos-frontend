"use client";

import { useSession } from "next-auth/react";
import { CircleAlertIcon } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/context/i18n-context";
import { useAiStatus } from "@/modules/ai/hooks/useAiQueries";
import { useChallengeAiGenerator } from "../../hooks/useChallengeAiGenerator";
import { AiGenerationTrace } from "./ai-generation-trace";
import { AiPromptForm } from "./ai-prompt-form";
import { AiProposalList } from "./ai-proposal-list";
import { AiUnavailable } from "./ai-unavailable";

/**
 * Generate daily challenge questions with AI: describe a topic, watch the
 * generation, then accept (as drafts) or discard each proposed question.
 */
export function AiGeneratorContent() {
  const { t } = useTranslation();
  const { data: session } = useSession();
  const { data: status, isLoading } = useAiStatus();
  const generator = useChallengeAiGenerator();
  const { generation } = generator;

  if (isLoading) return <Skeleton className="h-48 w-full rounded-xl" />;
  if (!status?.features.daily_challenges) return <AiUnavailable />;

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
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
          ? <AiProposalList key={generation.completed_at} output={generation.output} />
          : (
            <Alert>
              <CircleAlertIcon />
              <AlertTitle>{t("daily_challenges.ai.messages.empty_title")}</AlertTitle>
              <AlertDescription>{t("daily_challenges.ai.messages.empty_description")}</AlertDescription>
            </Alert>
          )
      )}
    </div>
  );
}
