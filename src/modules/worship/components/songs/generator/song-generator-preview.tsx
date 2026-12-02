"use client";

import { AlertTriangle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useTranslation } from "@/context/i18n-context";
import { WorshipSongAnalysis } from "../../../types";
import { ChordProPreview } from "../chordpro-preview";
import { SongGeneratorSummary } from "./song-generator-summary";

/** The analyzed song before it fills the form: summary, what to check, and its sections once each. */
export function SongGeneratorPreview({ song }: { song: WorshipSongAnalysis }) {
  const { t } = useTranslation();

  return (
    <div className="space-y-4">
      <SongGeneratorSummary song={song} />
      {song.warnings.length > 0 && (
        <Alert>
          <AlertTriangle className="size-4" />
          <AlertTitle>{t("worship.songs.generator.warnings")}</AlertTitle>
          <AlertDescription>
            <ul className="list-disc space-y-1 pl-4">
              {song.warnings.map((warning) => <li key={warning}>{warning}</li>)}
            </ul>
          </AlertDescription>
        </Alert>
      )}
      <div className="space-y-1.5">
        <p className="text-sm font-medium">{t("worship.songs.generator.sections")}</p>
        <ScrollArea className="h-72 rounded-md border">
          <div className="p-4">
            <ChordProPreview
              content={song.content}
              notes={song.section_notes ?? {}}
              emptyText={t("worship.songs.form.preview_empty")}
            />
          </div>
        </ScrollArea>
      </div>
    </div>
  );
}
