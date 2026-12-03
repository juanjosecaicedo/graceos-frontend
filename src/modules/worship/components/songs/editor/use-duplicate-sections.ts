"use client";

import { useMemo } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { duplicateSectionIndexes } from "../../../utils/song-sections";
import { SongFormValues } from "../../../validations";

/** Live list of sections sharing a name, so the editor can flag them before saving. */
export function useDuplicateSections() {
  const { control } = useFormContext<SongFormValues>();
  const sections = useWatch({ control, name: "sections" });

  return useMemo(() => {
    const names = (sections ?? []).map((section) => section?.name ?? "");
    const indexes = new Set(duplicateSectionIndexes(names));
    const labels = Array.from(new Set([...indexes].map((index) => names[index].trim())));
    return { indexes, labels };
  }, [sections]);
}
