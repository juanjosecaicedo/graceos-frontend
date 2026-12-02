"use client";

import { useRef } from "react";
import { useFieldArray, useFormContext, useWatch } from "react-hook-form";
import { AlertTriangle, Plus } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { useTranslation } from "@/context/i18n-context";
import { SongFormValues } from "../../../validations";
import { SongChordPalette } from "./song-chord-palette";
import { SongContentPreview } from "./song-content-preview";
import { SongSectionEditor } from "./song-section-editor";
import { useDuplicateSections } from "./use-duplicate-sections";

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
  const duplicates = useDuplicateSections();
  const listError = formState.errors.sections?.root ?? formState.errors.sections;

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
        {duplicates.labels.length > 0 && (
          <Alert variant="destructive" role="alert">
            <AlertTriangle className="size-4" />
            <AlertDescription>
              {t("worship.songs.editor.duplicate_sections", { names: duplicates.labels.join(", ") })}
            </AlertDescription>
          </Alert>
        )}
        <SongChordPalette songKey={songKey} onInsert={insertChord} />
        {fields.map((field, index) => (
          <SongSectionEditor
            key={field.id}
            index={index}
            duplicate={duplicates.indexes.has(index)}
            onFocus={(element) => { active.current = { index, element }; }}
            onRemove={fields.length > 1 ? () => { active.current = null; remove(index); } : undefined}
          />
        ))}
        {listError?.message && <FieldError errors={[listError]} />}
        <Button type="button" variant="outline" className="w-full border-dashed" onClick={() => append({ name: "", body: "", note: "" })}>
          <Plus className="mr-1.5 size-4" />{t("worship.songs.editor.add_section")}
        </Button>
      </div>
      <SongContentPreview />
    </div>
  );
}
