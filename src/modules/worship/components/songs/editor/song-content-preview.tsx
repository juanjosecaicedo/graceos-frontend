"use client";

import { useMemo } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTranslation } from "@/context/i18n-context";
import { sectionNotes, serializeSections } from "../../../utils/song-sections";
import { SongFormValues } from "../../../validations";
import { ChordProPreview } from "../chordpro-preview";

export function SongContentPreview() {
  const { t } = useTranslation();
  const { control } = useFormContext<SongFormValues>();
  const sections = useWatch({ control, name: "sections" });
  const content = useMemo(() => serializeSections(sections ?? []), [sections]);
  const notes = useMemo(() => sectionNotes(sections ?? []), [sections]);

  return (
    <Card className="h-fit lg:sticky lg:top-2">
      <CardHeader><CardTitle className="text-base">{t("worship.songs.form.preview")}</CardTitle></CardHeader>
      <CardContent>
        <ChordProPreview content={content} notes={notes} emptyText={t("worship.songs.form.preview_empty")} />
      </CardContent>
    </Card>
  );
}
