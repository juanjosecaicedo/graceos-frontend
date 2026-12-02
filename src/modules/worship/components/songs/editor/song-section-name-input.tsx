"use client";

import { Controller, useFormContext } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { useTranslation } from "@/context/i18n-context";
import { SongFormValues } from "../../../validations";

const SUGGESTIONS = ["intro", "verse", "pre_chorus", "chorus", "bridge", "interlude", "tag", "outro"] as const;

/** Free text with common section names suggested, so "Verso 2" or "Coro final" are possible. */
export function SongSectionNameInput({ index, duplicate = false }: { index: number; duplicate?: boolean }) {
  const { t } = useTranslation();
  const { control } = useFormContext<SongFormValues>();
  const listId = `section-names-${index}`;

  return (
    <Controller name={`sections.${index}.name`} control={control} render={({ field, fieldState }) => (
      <>
        <Input
          {...field}
          list={listId}
          aria-invalid={fieldState.invalid || duplicate}
          title={duplicate ? t("worship.validation.section_name_duplicate") : fieldState.error?.message}
          className="h-8 max-w-[220px] bg-background font-semibold"
          placeholder={t("worship.songs.editor.section_name_placeholder")}
          aria-label={t("worship.songs.editor.section_name_label")}
        />
        <datalist id={listId}>
          {SUGGESTIONS.map((key) => <option key={key} value={t(`worship.songs.sections.${key}`)} />)}
        </datalist>
        {duplicate && (
          <span className="truncate text-xs text-destructive">{t("worship.validation.section_name_duplicate")}</span>
        )}
        <span className="flex-1" />
      </>
    )} />
  );
}
