"use client";

import { useRouter } from "next/navigation";
import { useTranslation } from "@/context/i18n-context";
import { useWordSearchWorldMutations } from "../../hooks/useWordSearchWorldMutations";
import { useWorldAiGenerator } from "../../hooks/useWorldAiGenerator";
import { WorldAiPromptForm } from "./world-ai-prompt-form";
import { WorldAiResults } from "./world-ai-results";

/** Ask the AI for a world, review the levels it proposes and save the ones kept as a draft. */
export function WorldAiGenerator() {
  const router = useRouter();
  const { locale } = useTranslation();
  const ai = useWorldAiGenerator();
  const { create } = useWordSearchWorldMutations();

  const save = async (title: string, stars: number) => {
    const res = await create.mutateAsync({
      title,
      stars_required: stars,
      status: "draft",
      levels: ai.proposals.map((p) => ({
        title: p.title, reference: p.reference, difficulty: p.difficulty, seed: p.seed,
        hidden_message: p.hidden_message, hidden_reference: p.hidden_reference, words: p.words, source: "ai" as const,
      })),
    });
    router.push(`/${locale}/word-search/worlds/${res.data.id}/edit`);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
      <WorldAiPromptForm isRunning={ai.isRunning} onSubmit={(v) => ai.start.mutate(v)} />
      <WorldAiResults
        generation={ai.generation}
        isRunning={ai.isRunning}
        progress={ai.progress}
        proposals={ai.proposals}
        onRemove={ai.remove}
        isSaving={create.isPending}
        onSave={save}
      />
    </div>
  );
}
