"use client";

import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { useTranslation } from "@/context/i18n-context";
import { SaveWorshipSongPayload, WorshipSongResource } from "../../types";
import { createSongSchema, parseUniqueList, SongFormValues } from "../../validations";
import { ChordProPreview } from "./chordpro-preview";
import { SongMetaFields } from "./song-meta-fields";

interface Props {
  initial?: WorshipSongResource;
  isSaving: boolean;
  onCancel: () => void;
  onSubmit: (payload: SaveWorshipSongPayload) => Promise<void>;
}

export function SongForm({ initial, isSaving, onCancel, onSubmit }: Props) {
  const { t } = useTranslation();
  const a = initial?.attributes;
  const form = useForm<SongFormValues>({
    resolver: zodResolver(createSongSchema(t)),
    defaultValues: {
      title: a?.title ?? "",
      artist: a?.artist ?? "",
      default_key: a?.default_key ?? "G",
      visibility: a?.visibility ?? "private",
      tempo: a?.tempo ? String(a.tempo) : "",
      time_signature: a?.time_signature ?? "",
      themes_text: (a?.themes ?? []).join(", "),
      structure_text: (a?.structure ?? []).join(", "),
      ccli_number: a?.ccli_number ?? "",
      copyright: a?.copyright ?? "",
      content: a?.content ?? "",
    },
  });

  const liveContent = useWatch({ control: form.control, name: "content" }) ?? "";

  const handleSave = form.handleSubmit(async (vals) => {
    const themes = parseUniqueList(vals.themes_text).slice(0, 4);
    const structure = vals.structure_text.split(",").map((s) => s.trim()).filter(Boolean);
    await onSubmit({
      title: vals.title,
      artist: vals.artist.trim() || null,
      default_key: vals.default_key,
      visibility: vals.visibility,
      tempo: vals.tempo.trim() ? Number(vals.tempo) : null,
      time_signature: vals.time_signature.trim() || null,
      themes,
      structure,
      ccli_number: vals.ccli_number.trim() || null,
      copyright: vals.copyright.trim() || null,
      content: vals.content.trim() || null,
    });
  });

  return (
    <form onSubmit={handleSave} className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader><CardTitle className="text-base">{t("worship.songs.form.details")}</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <SongMetaFields control={form.control} />
          <Controller name="content" control={form.control} render={({ field }) => (
            <Field>
              <FieldLabel>{t("worship.songs.form.chordpro")}</FieldLabel>
              <Textarea rows={10} className="font-mono text-sm" placeholder={t("worship.songs.form.chordpro_placeholder")} {...field} />
            </Field>
          )} />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onCancel}>{t("worship.common.cancel")}</Button>
            <Button type="submit" disabled={isSaving}>{t("worship.common.save")}</Button>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle className="text-base">{t("worship.songs.form.preview")}</CardTitle></CardHeader>
        <CardContent>
          <ChordProPreview content={liveContent} emptyText={t("worship.songs.form.preview_empty")} />
        </CardContent>
      </Card>
    </form>
  );
}
