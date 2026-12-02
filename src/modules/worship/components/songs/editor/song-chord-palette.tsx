"use client";

import { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";
import { diatonicChords } from "../../../utils/diatonic-chords";

interface Props {
  songKey: string;
  onInsert: (chord: string) => void;
}

/** The chords of the song's key; changing the key in Details updates them. */
export function SongChordPalette({ songKey, onInsert }: Props) {
  const { t } = useTranslation();
  const { main, variants } = useMemo(() => diatonicChords(songKey), [songKey]);
  if (main.length === 0) return null;

  return (
    <div className="sticky top-2 z-10 space-y-2 rounded-xl border bg-background/95 p-3 shadow-sm backdrop-blur">
      <p className="text-xs text-muted-foreground">{t("worship.songs.editor.chords_in_key", { key: songKey })}</p>
      <div className="flex flex-wrap gap-1.5">
        {main.map((chord) => (
          <Button key={chord} type="button" size="sm" variant="outline" className="font-bold" onMouseDown={(e) => e.preventDefault()} onClick={() => onInsert(chord)}>
            {chord}
          </Button>
        ))}
        {variants.map((chord) => (
          <Button key={chord} type="button" size="sm" variant="ghost" className="border border-dashed" onMouseDown={(e) => e.preventDefault()} onClick={() => onInsert(chord)}>
            {chord}
          </Button>
        ))}
      </div>
    </div>
  );
}
