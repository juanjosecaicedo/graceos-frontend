"use client";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { Spinner } from "@/components/ui/spinner";
import { useTranslation } from "@/context/i18n-context";
import { WordSearchAiGeneration, WordSearchAiProposal } from "../../types";
import { WorldAiProposalCard } from "./world-ai-proposal-card";
import { WorldAiSaveForm } from "./world-ai-save-form";

interface Props {
  generation?: WordSearchAiGeneration;
  isRunning: boolean;
  proposals: WordSearchAiProposal[];
  onRemove: (number: number) => void;
  isSaving: boolean;
  onSave: (title: string, stars: number) => void;
}

export function WorldAiResults({ generation, isRunning, proposals, onRemove, isSaving, onSave }: Props) {
  const { t } = useTranslation();
  const a = generation?.attributes;

  if (isRunning) {
    return (
      <div className="flex items-center gap-3 rounded-xl border p-6 text-sm text-muted-foreground">
        <Spinner /> {t("word_search.ai.running")}
      </div>
    );
  }
  if (a?.status === "failed") {
    return <Alert variant="destructive"><AlertTitle>{t("word_search.ai.failed")}</AlertTitle><AlertDescription>{a.error_message}</AlertDescription></Alert>;
  }
  if (!a?.output) {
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
      <Alert>
        <AlertTitle>{t("word_search.ai.ready", { count: proposals.length })}</AlertTitle>
        <AlertDescription>
          {a.output.discarded > 0 ? t("word_search.ai.discarded", { count: a.output.discarded }) : t("word_search.ai.review")}
        </AlertDescription>
      </Alert>
      {proposals.map((p) => <WorldAiProposalCard key={p.number} proposal={p} onRemove={() => onRemove(p.number)} />)}
      <WorldAiSaveForm
        defaultTitle={a.input.topic}
        count={proposals.length}
        isPending={isSaving}
        onSubmit={(v) => onSave(v.title, v.stars_required)}
      />
    </div>
  );
}
