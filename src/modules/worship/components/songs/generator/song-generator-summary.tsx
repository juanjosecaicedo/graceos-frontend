"use client";

import { Badge } from "@/components/ui/badge";
import { useTranslation } from "@/context/i18n-context";
import { WorshipSongAnalysis } from "../../../types";

/** What was read: details, how many sections were found and kept, and the playing order. */
export function SongGeneratorSummary({ song }: { song: WorshipSongAnalysis }) {
  const { t } = useTranslation();
  const details = [
    [t("worship.songs.columns.key"), song.default_key],
    [t("worship.songs.form.capo"), song.capo != null ? String(song.capo) : null],
    [t("worship.songs.form.tempo"), song.tempo ? t("worship.songs.bpm_value", { tempo: song.tempo }) : null],
    [t("worship.songs.form.time_signature"), song.time_signature],
  ].filter((d): d is [string, string] => d[1] !== null);

  return (
    <div className="space-y-3">
      <div>
        <p className="text-lg font-semibold leading-tight">{song.title}</p>
        {song.artist && <p className="text-sm text-muted-foreground">{song.artist}</p>}
      </div>
      <div className="flex flex-wrap gap-2">
        {details.map(([label, value]) => (
          <Badge key={label} variant="outline" className="font-normal">
            {label}: <span className="ml-1 font-semibold">{value}</span>
          </Badge>
        ))}
      </div>
      <p className="text-sm text-muted-foreground">
        {t("worship.songs.generator.stats", {
          found: song.stats.occurrences,
          unique: song.stats.sections,
          parts: song.stats.parts,
        })}
      </p>
      {song.structure.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-medium text-muted-foreground">{t("worship.songs.generator.structure")}:</span>
          {song.structure.map((part, idx) => (
            <Badge key={idx} variant="secondary" className="font-normal">
              {part.name}
              {part.repeat > 1 && <span className="ml-1 font-semibold">×{part.repeat}</span>}
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}
