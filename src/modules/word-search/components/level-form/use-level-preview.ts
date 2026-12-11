"use client";

import { useCallback, useEffect, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { UseFormReturn, useWatch } from "react-hook-form";
import { ApiError } from "@/types/Api";
import { wordSearchLevelsApi } from "../../api-client/levels";
import { WordSearchPreview } from "../../types";
import { LevelFormValues, normalizeWord } from "../../validations";
import { toPayload } from "./level-form-mapper";

const DEBOUNCE_MS = 700;

/**
 * Asks the API for the grid while the admin edits the level. The seed of the
 * preview goes back into the form, so the saved grid is the one on screen.
 * Changing the words keeps the seed; "shuffle again" asks for a new one.
 */
export function useLevelPreview(form: UseFormReturn<LevelFormValues>) {
  const [preview, setPreview] = useState<WordSearchPreview | null>(null);
  const [difficulty, words, hidden] = useWatch({ control: form.control, name: ["difficulty", "words", "hidden_message"] });
  const key = JSON.stringify([difficulty, words, hidden]);

  const mutation = useMutation<{ data: WordSearchPreview }, ApiError, number | null>({
    mutationFn: (seed) => wordSearchLevelsApi.preview({ ...toPayload(form.getValues()), seed }),
    onSuccess: (res) => {
      setPreview(res.data);
      form.setValue("seed", res.data.seed, { shouldDirty: true });
    },
  });
  const { mutate } = mutation;

  const run = useCallback((seed: number | null) => {
    const words = form.getValues("words").filter((w) => normalizeWord(w.display).length >= 3);
    if (words.length >= 3) mutate(seed);
  }, [form, mutate]);

  useEffect(() => {
    const timer = setTimeout(() => run(form.getValues("seed")), DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [key, run, form]);

  return {
    preview,
    error: mutation.error,
    isLoading: mutation.isPending,
    shuffle: () => run(null),
  };
}
