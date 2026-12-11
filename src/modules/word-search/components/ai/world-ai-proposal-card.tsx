"use client";

import { X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useTranslation } from "@/context/i18n-context";
import { WordSearchAiProposal } from "../../types";
import { DifficultyBadge } from "../shared/difficulty-badge";
import { GridPreview } from "../shared/grid-preview";

/** One proposed level: its theme, words, hidden message and the grid the server built. */
export function WorldAiProposalCard({ proposal, onRemove }: { proposal: WordSearchAiProposal; onRemove: () => void }) {
  const { t } = useTranslation();

  return (
    <Card>
      <CardContent className="grid gap-4 md:grid-cols-[minmax(0,1fr)_160px]">
        <div className="flex min-w-0 flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold">{t("word_search.levels.number", { number: proposal.number })} · {proposal.title}</span>
            <DifficultyBadge difficulty={proposal.difficulty} />
            {proposal.reference && <span className="text-sm text-muted-foreground">{proposal.reference}</span>}
            <Button variant="ghost" size="icon" className="ml-auto" onClick={onRemove} aria-label={t("word_search.ai.remove")}>
              <X />
            </Button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {proposal.words.map((w) => (
              <Badge key={w.display} variant="outline" title={[w.reference, w.verse_text].filter(Boolean).join(" — ")}>
                {w.display}
              </Badge>
            ))}
          </div>
          {proposal.hidden_message && (
            <p className="text-sm text-muted-foreground">
              {t("word_search.ai.hidden", { message: proposal.hidden_message, reference: proposal.hidden_reference ?? "" })}
            </p>
          )}
        </div>
        <GridPreview rows={proposal.grid} className="text-[10px]" />
      </CardContent>
    </Card>
  );
}
