"use client";

import { Control, useWatch } from "react-hook-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useTranslation } from "@/context/i18n-context";
import { useBibleBooks } from "@/modules/daily-verses/hooks/useBibleBooks";
import { DailyChallengeFormValues } from "../../../validations";
import { PASSAGE_PERFECT_BONUS, PASSAGE_POINTS, bareWord, splitPassage } from "./passage-words";

/** How members will see the passage in the app, before answering. */
export function PassagePreview({ control }: { control: Control<DailyChallengeFormValues> }) {
  const { t } = useTranslation();
  const { data: booksData } = useBibleBooks();
  const [text, blanks, distractors, difficulty, version, book, chapter, verses] = useWatch({
    control,
    name: ["passage_text", "passage_blanks", "passage_distractors", "difficulty", "passage_version", "reference_book", "reference_chapter", "reference_verses"],
  });
  const bookLabel = booksData?.data.find((b) => b.value === book)?.label;
  const reference = bookLabel ? `${bookLabel} ${chapter ?? ""}${verses ? `:${verses}` : ""}`.trim() : "";
  const words = splitPassage(text ?? "");
  const hidden = new Set(blanks);
  const answers = blanks.map((i) => bareWord(words[i] ?? ""));
  const bank = [...answers, ...(difficulty === "medium" ? distractors : [])].sort((a, b) => a.localeCompare(b));
  const max = blanks.length * PASSAGE_POINTS[difficulty] + (blanks.length > 0 ? PASSAGE_PERFECT_BONUS : 0);
  const source = [reference, version].filter(Boolean).join(" · ");

  return (
    <Card className="lg:sticky lg:top-6">
      <CardHeader>
        <CardTitle className="text-base">{t("daily_challenges.preview.title")}</CardTitle>
        <CardDescription>{t("daily_challenges.preview.description")}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="rounded-3xl border bg-muted/40 p-2.5">
          <div className="flex flex-col gap-3 rounded-2xl border bg-background p-4">
            <span className="text-xs text-muted-foreground">
              {t("daily_challenges.type.passage")} · {t(`daily_challenges.difficulty.${difficulty}`)} · {t("daily_challenges.preview.up_to", { points: max })}
            </span>
            {source && <span className="text-xs font-bold text-primary">{source}</span>}
            <p className="flex flex-wrap items-center gap-x-1 gap-y-1.5 text-[15px] leading-6">
              {words.length === 0 && <span className="text-muted-foreground">{t("daily_challenges.preview.passage_placeholder")}</span>}
              {words.map((word, index) => hidden.has(index) ? (
                <span
                  key={index} style={{ minWidth: `${Math.max(2.75, bareWord(word).length * 0.5)}rem` }}
                  className="inline-flex h-6 items-center rounded-md border border-dashed border-muted-foreground/60 px-1.5 text-xs font-semibold text-muted-foreground"
                >
                  {difficulty === "hard" ? `${bareWord(word).charAt(0)}…` : ""}
                </span>
              ) : <span key={index}>{word}</span>)}
            </p>
            {difficulty === "hard" ? (
              <span className="text-xs text-muted-foreground">{t("daily_challenges.preview.passage_typing")}</span>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {bank.map((word, index) => (
                  <span key={`${word}-${index}`} className="inline-flex h-8 items-center rounded-lg border px-2.5 text-sm font-semibold">{word}</span>
                ))}
              </div>
            )}
          </div>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">{t("daily_challenges.preview.passage_hidden")}</p>
      </CardContent>
    </Card>
  );
}
