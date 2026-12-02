"use client";

import { Controller, useFormContext } from "react-hook-form";
import { StickyNote, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useTranslation } from "@/context/i18n-context";
import { cn } from "@/lib/utils";
import { SongFormValues } from "../../../validations";
import { SongSectionNameInput } from "./song-section-name-input";

interface Props {
  index: number;
  /** Another section has the same name: outline it in red. */
  duplicate?: boolean;
  onFocus: (element: HTMLTextAreaElement) => void;
  onRemove?: () => void;
}

export function SongSectionEditor({ index, duplicate = false, onFocus, onRemove }: Props) {
  const { t } = useTranslation();
  const { control } = useFormContext<SongFormValues>();

  return (
    <Card className={cn("gap-0 overflow-hidden py-0", duplicate && "border-destructive ring-1 ring-destructive/40")}>
      <div className="flex items-center gap-2 border-b bg-muted/40 px-3 py-2">
        <SongSectionNameInput index={index} duplicate={duplicate} />
        {onRemove && (
          <Button type="button" variant="ghost" size="icon" onClick={onRemove} aria-label={t("worship.songs.editor.remove_section")}>
            <Trash2 className="size-4 text-destructive" />
          </Button>
        )}
      </div>
      <CardContent className="space-y-2 p-3">
        <Controller name={`sections.${index}.note`} control={control} render={({ field, fieldState }) => (
          <div className="flex items-center gap-2">
            <StickyNote className="size-4 shrink-0 text-amber-600" aria-hidden />
            <Input
              {...field}
              className="h-8 border-dashed text-sm italic"
              placeholder={t("worship.songs.editor.note_placeholder")}
              aria-label={t("worship.songs.editor.note_label")}
            />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </div>
        )} />
        <Controller name={`sections.${index}.body`} control={control} render={({ field }) => (
          <Textarea
            {...field}
            rows={5}
            className="font-mono text-sm leading-7"
            placeholder={t("worship.songs.editor.body_placeholder")}
            aria-label={t("worship.songs.editor.body_label")}
            onFocus={(e) => onFocus(e.currentTarget)}
            onSelect={(e) => onFocus(e.currentTarget)}
          />
        )} />
      </CardContent>
    </Card>
  );
}
