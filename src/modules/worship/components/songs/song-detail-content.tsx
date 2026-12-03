"use client";

import { useMemo, useRef, useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { usePermissions } from "@/components/auth/permission-guard";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { useWorshipChurch } from "../../hooks/useWorshipChurch";
import { useActiveSongPart } from "../../hooks/useActiveSongPart";
import { useWorshipSong } from "../../hooks/useWorshipSongs";
import { chordProBlocks } from "../../utils/chordpro-blocks";
import { arrangeSong } from "../../utils/song-arrangement";
import { ChordProPreview } from "./chordpro-preview";
import { SongDetailActions } from "./detail/song-detail-actions";
import { SongDetailMeta } from "./detail/song-detail-meta";
import { SongStructureBar } from "./detail/song-structure-bar";
import { SongFilesCard } from "./song-files-card";

export function SongDetailContent({ songId }: { songId: string }) {
  const { t } = useTranslation();
  const { hasPermission } = usePermissions();
  const canManage = hasPermission(PERMISSIONS.WORSHIP.MANAGE);
  const { churches, isLoadingChurches } = useWorshipChurch();
  const [selectedKey, setSelectedKey] = useState<string | undefined>(undefined);
  const { data, isLoading } = useWorshipSong(songId, selectedKey);
  const attrs = data?.data?.attributes;
  const arranged = useMemo(
    () => arrangeSong(attrs?.content ?? "", attrs?.structure ?? []),
    [attrs?.content, attrs?.structure],
  );
  // The parts as the chart shows them, in playing order, for the structure bar.
  const parts = useMemo(
    () => chordProBlocks(arranged.content)
      .flatMap((b) => (b.name === null ? [] : [b.name]))
      .map((name, i) => ({ name, repeat: arranged.repeats[i] ?? 1 })),
    [arranged],
  );
  const chartRef = useRef<HTMLDivElement>(null);
  const { active, jump } = useActiveSongPart(chartRef, arranged.content);

  if (isLoading) return <Skeleton className="h-72 w-full rounded-xl" />;
  const song = data?.data;
  if (!song) return <p className="py-12 text-center text-sm text-muted-foreground">{t("worship.songs.not_found")}</p>;

  const a = song.attributes;
  const isOwn = !isLoadingChurches && churches.some((c) => Number(c.id) === a.church_id);

  return (
    <div className="space-y-5">
      <Card>
        <CardHeader className="flex flex-wrap flex-row items-start justify-between gap-4">
          <SongDetailMeta song={song} />
          {!isLoadingChurches && (
            <SongDetailActions
              song={song}
              isOwn={isOwn}
              canManage={canManage}
              viewKey={a.key ?? a.default_key}
              onViewKeyChange={setSelectedKey}
              onTeamKeyChanged={() => setSelectedKey(undefined)}
            />
          )}
        </CardHeader>
        <CardContent className="space-y-4">
          <SongStructureBar parts={parts} active={active} onJump={jump} />
          {a.description && (
            <div className="rounded-xl border bg-muted/40 p-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t("worship.songs.editor.description")}</p>
              <p className="mt-1 whitespace-pre-line text-sm">{a.description}</p>
            </div>
          )}
          <div ref={chartRef}>
            <ChordProPreview
              content={arranged.content}
              notes={a.section_notes ?? {}}
              repeats={arranged.repeats}
              activePart={active}
              emptyText={t("worship.songs.form.preview_empty")}
            />
          </div>
        </CardContent>
      </Card>
      {!isLoadingChurches && isOwn && <SongFilesCard songId={song.id} canManage={canManage} />}
    </div>
  );
}
