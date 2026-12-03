"use client";

import { useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "@/lib/toast";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTranslation } from "@/context/i18n-context";
import { SaveWorshipSongPayload, WorshipSongResource } from "../../types";
import { songFormDefaults, songFormPayload } from "../../utils/song-form-mapper";
import { createSongSchema, SongFormValues } from "../../validations";
import { SongContentTab } from "./editor/song-content-tab";
import { SongDetailsTab } from "./editor/song-details-tab";
import { SongStructureTab } from "./editor/song-structure-tab";

interface Props {
  initial?: WorshipSongResource;
  /** Filled from an import, not yet saved: it can be saved without changes. */
  prefilled?: boolean;
  churchId: number;
  isSaving: boolean;
  onCancel: () => void;
  onSubmit: (payload: SaveWorshipSongPayload) => Promise<void>;
}

type EditorTab = "details" | "content" | "structure";

/** The song editor: details, then lyrics and chords by section, then the order they are played in. */
export function SongForm({ initial, prefilled = false, churchId, isSaving, onCancel, onSubmit }: Props) {
  const { t } = useTranslation();
  const [tab, setTab] = useState<EditorTab>("details");
  const form = useForm<SongFormValues>({
    resolver: zodResolver(createSongSchema(t)),
    defaultValues: songFormDefaults(initial),
  });

  const handleSave = form.handleSubmit(
    async (vals) => onSubmit(songFormPayload(vals)),
    (errors) => {
      setTab(errors.sections ? "content" : errors.structure ? "structure" : "details");
      toast.error(t("worship.validation.form_invalid"), { position: "top-right" });
    },
  );

  return (
    <FormProvider {...form}>
      <form onSubmit={handleSave} className="space-y-5">
        <Tabs value={tab} onValueChange={(v) => setTab(v as EditorTab)}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <TabsList>
              <TabsTrigger value="details">{t("worship.songs.editor.tabs.details")}</TabsTrigger>
              <TabsTrigger value="content">{t("worship.songs.editor.tabs.content")}</TabsTrigger>
              <TabsTrigger value="structure">{t("worship.songs.editor.tabs.structure")}</TabsTrigger>
            </TabsList>
            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={onCancel}>{t("worship.common.cancel")}</Button>
              <Button type="submit" disabled={isSaving || (!prefilled && !form.formState.isDirty)}>{t("worship.common.save")}</Button>
            </div>
          </div>
          <TabsContent value="details" className="pt-4"><SongDetailsTab churchId={churchId} /></TabsContent>
          <TabsContent value="content" className="pt-4"><SongContentTab /></TabsContent>
          <TabsContent value="structure" className="pt-4"><SongStructureTab /></TabsContent>
        </Tabs>
      </form>
    </FormProvider>
  );
}
