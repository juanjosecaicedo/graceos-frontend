"use client";

import { useState } from "react";
import Link from "next/link";
import { Copy, Pencil } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { usePermissions } from "@/components/auth/permission-guard";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { useWorshipChurch } from "../../hooks/useWorshipChurch";
import { useWorshipSong } from "../../hooks/useWorshipSongs";
import { useWorshipSongMutations } from "../../hooks/useWorshipSongMutations";
import { sameModeKeys } from "../../utils/chordpro";
import { ChordProPreview } from "./chordpro-preview";
import { SongFilesCard } from "./song-files-card";

export function SongDetailContent({ songId }: { songId: string }) {
  const { t, locale } = useTranslation();
  const { hasPermission } = usePermissions();
  const canManage = hasPermission(PERMISSIONS.WORSHIP.MANAGE);
  const { activeChurchId } = useWorshipChurch();
  const [selectedKey, setSelectedKey] = useState<string | undefined>(undefined);
  const { data, isLoading } = useWorshipSong(songId, selectedKey);
  const { copySong } = useWorshipSongMutations(songId);

  if (isLoading) return <Skeleton className="h-72 w-full rounded-xl" />;
  const song = data?.data;
  if (!song) return <p className="py-12 text-center text-sm text-muted-foreground">{t("worship.songs.not_found")}</p>;

  const a = song.attributes;
  const isOwn = a.church_id === activeChurchId || activeChurchId === 0;
  const currentKey = a.key ?? a.default_key;
  const keys = sameModeKeys(a.default_key);

  return (
    <div className="space-y-5">
      <Card>
        <CardHeader className="flex flex-wrap flex-row items-start justify-between gap-4">
          <div className="space-y-1.5">
            <CardTitle className="text-xl">{a.title}</CardTitle>
            <p className="text-sm text-muted-foreground">{a.artist ?? ""}</p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              <Badge variant="outline">{t("worship.songs.detail.original_key", { key: a.default_key })}</Badge>
              {a.tempo && <Badge variant="secondary">{a.tempo} bpm</Badge>}
              {a.time_signature && <Badge variant="secondary">{a.time_signature}</Badge>}
              {a.themes.map((th) => <Badge key={th} variant="secondary">{th}</Badge>)}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Select value={currentKey} onValueChange={setSelectedKey}>
              <SelectTrigger className="w-[120px]"><SelectValue /></SelectTrigger>
              <SelectContent>{keys.map((k) => <SelectItem key={k} value={k}>{k}</SelectItem>)}</SelectContent>
            </Select>
            {isOwn && canManage && (
              <Button asChild size="sm" variant="outline">
                <Link href={`/${locale}/worship/songs/${song.id}/edit`}>
                  <Pencil className="mr-1.5 size-4" />{t("worship.common.edit")}
                </Link>
              </Button>
            )}
            {!isOwn && canManage && (
              <Button size="sm" disabled={copySong.isPending} onClick={() => copySong.mutate({ id: song.id, church_id: activeChurchId })}>
                <Copy className="mr-1.5 size-4" />{t("worship.songs.actions.copy")}
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <ChordProPreview content={a.content ?? ""} emptyText={t("worship.songs.form.preview_empty")} />
        </CardContent>
      </Card>
      {isOwn && <SongFilesCard songId={song.id} canManage={canManage} />}
    </div>
  );
}
