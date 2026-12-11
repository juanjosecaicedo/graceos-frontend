"use client";

import { useMemo } from "react";
import { useForm, UseFormReturn, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { FieldSeparator } from "@/components/ui/field";
import { useTranslation } from "@/context/i18n-context";
import { WordSearchLevelData, WordSearchLevelResource } from "../../types";
import { LevelFormValues, createLevelSchema } from "../../validations";
import { WordsField, WordsShape } from "../shared/words-field";
import { GRID_SIZE, difficultyForNumber, toFormValues, toPayload } from "./level-form-mapper";
import { LevelFields } from "./level-fields";
import { LevelHiddenFields } from "./level-hidden-fields";
import { LevelPreviewCard } from "./level-preview-card";
import { useLevelPreview } from "./use-level-preview";

interface Props {
  initialData?: WordSearchLevelResource;
  /** Number the level will have, to suggest its difficulty. */
  number?: number | null;
  isPending: boolean;
  onCancel: () => void;
  onSubmit: (data: WordSearchLevelData) => Promise<void>;
}

/** Create or edit a level, with the grid rebuilt live beside the form. */
export function LevelForm({ initialData, number, isPending, onCancel, onSubmit }: Props) {
  const { t } = useTranslation();
  const suggested = number ? difficultyForNumber(number) : undefined;
  const defaultValues = useMemo(
    () => toFormValues(initialData, suggested),
    // Only on first render: later changes come from the user.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [initialData?.id],
  );
  const form = useForm<LevelFormValues>({ resolver: zodResolver(createLevelSchema(t)), defaultValues });
  const { preview, error, isLoading, shuffle } = useLevelPreview(form);
  const size = GRID_SIZE[useWatch({ control: form.control, name: "difficulty" })];

  return (
    <form onSubmit={form.handleSubmit((v) => onSubmit(toPayload(v)))} className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
      <Card>
        <CardContent className="flex flex-col gap-6">
          <LevelFields form={form} suggested={suggested} number={number} />
          <FieldSeparator />
          <WordsField form={form as unknown as UseFormReturn<WordsShape>} allowPins maxLetters={size} />
          <FieldSeparator />
          <LevelHiddenFields
            form={form as unknown as UseFormReturn<{ hidden_message: string; hidden_reference: string }>}
            freeCells={preview?.free_cells}
          />
          <div className="flex flex-wrap justify-end gap-2 border-t pt-4">
            <Button type="button" variant="outline" onClick={onCancel}>{t("common.cancel")}</Button>
            <Button type="submit" disabled={isPending || Boolean(error)}>
              {initialData ? t("word_search.form.save_level") : t("word_search.form.create_level")}
            </Button>
          </div>
        </CardContent>
      </Card>
      <LevelPreviewCard preview={preview} error={error} isLoading={isLoading} onShuffle={shuffle} />
    </form>
  );
}
