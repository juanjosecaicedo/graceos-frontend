"use client";

import { Badge } from "@/components/ui/badge";
import { CardTitle } from "@/components/ui/card";
import { useTranslation } from "@/context/i18n-context";
import { WorshipSongResource } from "../../../types";
import { partLabel } from "../../../utils/song-sections";

export function SongDetailMeta({ song }: { song: WorshipSongResource }) {
  const { t } = useTranslation();
  const a = song.attributes;

  return (
    <div className="space-y-1.5">
      <CardTitle className="text-xl">{a.title}</CardTitle>
      {a.artist && <p className="text-sm text-muted-foreground">{a.artist}</p>}
      <div className="flex flex-wrap gap-1.5 pt-1">
        <Badge variant="outline">{t("worship.songs.detail.team_key", { key: a.default_key })}</Badge>
        {a.original_key && a.original_key !== a.default_key && (
          <Badge variant="outline">{t("worship.songs.detail.original_key", { key: a.original_key })}</Badge>
        )}
        {a.tempo && <Badge variant="secondary">{t("worship.songs.bpm_value", { tempo: a.tempo })}</Badge>}
        {a.time_signature && <Badge variant="secondary">{a.time_signature}</Badge>}
        {a.themes.map((th) => <Badge key={th} variant="secondary">{th}</Badge>)}
      </div>
      {(a.ccli_number || a.copyright) && (
        <p className="text-xs text-muted-foreground">
          {[a.ccli_number ? `${t("worship.songs.form.ccli")}: ${a.ccli_number}` : null, a.copyright].filter(Boolean).join(" · ")}
        </p>
      )}
      {a.structure.length > 0 && (
        <div className="flex flex-wrap items-center gap-1 pt-1">
          <span className="text-xs font-medium text-muted-foreground">{t("worship.songs.editor.tabs.structure")}:</span>
          {a.structure.map((part, idx) => (
            <Badge key={`${part.name}-${idx}`} variant="outline" className="text-xs">{partLabel(part)}</Badge>
          ))}
        </div>
      )}
    </div>
  );
}
