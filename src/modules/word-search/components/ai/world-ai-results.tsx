"use client";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { useTranslation } from "@/context/i18n-context";
import { WordSearchAiGeneration, WordSearchAiProposal } from "../../types";
import { WorldAiProgress } from "./world-ai-progress";
import { WorldAiProposalCard } from "./world-ai-proposal-card";
import { WorldAiSaveForm } from "./world-ai-save-form";
import { WorldAiSummary } from "./world-ai-summary";

interface Props {
  generation?: WordSearchAiGeneration;
  isRunning: boolean;
  progress: { done: number; total: number };
  proposals: WordSearchAiProposal[];
  onRemove: (number: number) => void;
  isSaving: boolean;
  onSave: (title: string, stars: number) => void;
}

export function WorldAiResults({ generation, isRunning, progress, proposals, onRemove, isSaving, onSave }: Props) {
  const { t } = useTranslation();
  const a = generation?.attributes;
  const output = a?.output;

  if (a?.status === "failed") {
    return <Alert variant="destructive"><AlertTitle>{t("word_search.ai.failed")}</AlertTitle><AlertDescription>{a.error_message}</AlertDescription></Alert>;
  }
  if (!isRunning && !output) {
    return (
      <Empty className="border">
        <EmptyHeader>
          <EmptyTitle>{t("word_search.ai.empty_title")}</EmptyTitle>
          <EmptyDescription>{t("word_search.ai.empty_description")}</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {isRunning
        ? <WorldAiProgress done={progress.done} total={progress.total} levels={proposals.length} />
        : output && <WorldAiSummary output={output} kept={proposals.length} errorMessage={a?.error_message ?? null} />}
      {proposals.map((p) => <WorldAiProposalCard key={p.number} proposal={p} onRemove={() => onRemove(p.number)} />)}
      {!isRunning && a?.status === "completed" && proposals.length > 0 && (
        <WorldAiSaveForm
          defaultTitle={a.input.topic}
          suggestedStars={output?.suggested_stars_required ?? 0}
          count={proposals.length}
          isPending={isSaving}
          onSubmit={(v) => onSave(v.title, v.stars_required)}
        />
      )}
    </div>
  );
}
