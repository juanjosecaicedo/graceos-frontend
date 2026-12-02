"use client";

import { useRef } from "react";
import { useFieldArray, useFormContext, useWatch } from "react-hook-form";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { useTranslation } from "@/context/i18n-context";
import { SongFormValues } from "../../../validations";
import { SongChordPalette } from "./song-chord-palette";
import { SongContentPreview } from "./song-content-preview";
import { SongSectionEditor } from "./song-section-editor";

export interface ActiveField {
  index: number;
  element: HTMLTextAreaElement;
}

/** One box per section; the chord toolbar inserts chords where the cursor is. */
export function SongContentTab() {
  const { t } = useTranslation();
  const { control, getValues, setValue, formState } = useFormContext<SongFormValues>();
  const { fields, append, remove } = useFieldArray({ control, name: "sections" });
  const songKey = useWatch({ control, name: "default_key" });
  const active = useRef<ActiveField | null>(null);

  const insertChord = (chord: string) => {
    const target: { index: number; element: HTMLTextAreaElement | null } =
      active.current ?? { index: fields.length - 1, element: null };
    const path = `sections.${target.index}.body` as const;
    const value = getValues(path) ?? "";
    const start = target.element?.selectionStart ?? value.length;
    const end = target.element?.selectionEnd ?? value.length;
    const next = `${value.slice(0, start)}[${chord}]${value.slice(end)}`;
    setValue(path, next, { shouldDirty: true });
    requestAnimationFrame(() => {
      const caret = start + chord.length + 2;
      target.element?.focus();
      target.element?.setSelectionRange(caret, caret);
    });
  };

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="space-y-3">
        <p className="text-sm text-muted-foreground">{t("worship.songs.editor.content_help")}</p>
        <SongChordPalette songKey={songKey} onInsert={insertChord} />
        {fields.map((field, index) => (
          <SongSectionEditor
            key={field.id}
            index={index}
            onFocus={(element) => { active.current = { index, element }; }}
            onRemove={fields.length > 1 ? () => { active.current = null; remove(index); } : undefined}
          />
        ))}
        {formState.errors.sections?.message && <FieldError errors={[formState.errors.sections]} />}
        <Button type="button" variant="outline" className="w-full border-dashed" onClick={() => append({ name: "", body: "", note: "" })}>
          <Plus className="mr-1.5 size-4" />{t("worship.songs.editor.add_section")}
        </Button>
      </div>
      <SongContentPreview />
    </div>
  );
}
