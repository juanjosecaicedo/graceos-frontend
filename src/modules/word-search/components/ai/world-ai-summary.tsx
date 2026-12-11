"use client";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useTranslation } from "@/context/i18n-context";
import { WordSearchAiOutput } from "../../types";

interface Props {
  output: WordSearchAiOutput;
  kept: number;
  errorMessage: string | null;
}

/** What came back: levels ready, and why the others were dropped. */
export function WorldAiSummary({ output, kept, errorMessage }: Props) {
  const { t } = useTranslation();
  const reasons = Object.entries(output.discard_reasons ?? {}).filter(([, n]) => (n ?? 0) > 0);
  const empty = output.proposals.length === 0;

  return (
    <Alert variant={empty ? "destructive" : "default"}>
      <AlertTitle>{empty ? t("word_search.ai.none") : t("word_search.ai.ready", { count: kept })}</AlertTitle>
      <AlertDescription>
        {reasons.length === 0 ? (
          <p>{t("word_search.ai.review")}</p>
        ) : (
          <ul className="list-disc pl-4">
            {reasons.map(([reason, count]) => (
              <li key={reason}>{t(`word_search.ai.reasons.${reason}`, { count: count ?? 0 })}</li>
            ))}
          </ul>
        )}
        {(output.words_dropped ?? 0) > 0 && <p>{t("word_search.ai.words_dropped", { count: output.words_dropped })}</p>}
        {errorMessage && <p>{errorMessage}</p>}
      </AlertDescription>
    </Alert>
  );
}
