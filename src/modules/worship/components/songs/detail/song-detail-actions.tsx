"use client";

import { useState } from "react";
import Link from "next/link";
import { Copy, KeyRound, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useTranslation } from "@/context/i18n-context";
import { useChurchScope } from "@/modules/church-scope/context";
import { useWorshipSongMutations } from "../../../hooks/useWorshipSongMutations";
import { WorshipSongResource } from "../../../types";
import { sameModeKeys } from "../../../utils/chordpro";
import { SongExportMenu } from "./song-export-menu";
import { SongTeamKeyDialog } from "./song-team-key-dialog";

interface Props {
  song: WorshipSongResource;
  isOwn: boolean;
  canManage: boolean;
  viewKey: string;
  onViewKeyChange: (key: string) => void;
  onTeamKeyChanged: () => void;
}

export function SongDetailActions({ song, isOwn, canManage, viewKey, onViewKeyChange, onTeamKeyChanged }: Props) {
  const { t, locale } = useTranslation();
  const { churchId: activeChurchId = 0 } = useChurchScope();
  const { copySong } = useWorshipSongMutations(song.id);
  const [keyOpen, setKeyOpen] = useState(false);
  const a = song.attributes;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Select value={viewKey} onValueChange={onViewKeyChange}>
        <SelectTrigger className="w-[120px]" aria-label={t("worship.songs.detail.preview_key")}><SelectValue /></SelectTrigger>
        <SelectContent>{sameModeKeys(a.default_key).map((k) => <SelectItem key={k} value={k}>{k}</SelectItem>)}</SelectContent>
      </Select>
      <SongExportMenu songId={song.id} />
      {isOwn && canManage && (
        <>
          <Button size="sm" variant="outline" onClick={() => setKeyOpen(true)}>
            <KeyRound className="mr-1.5 size-4" />{t("worship.songs.team_key.action")}
          </Button>
          <Button asChild size="sm" variant="outline">
            <Link href={`/${locale}/worship/songs/${song.id}/edit`}><Pencil className="mr-1.5 size-4" />{t("worship.common.edit")}</Link>
          </Button>
          <SongTeamKeyDialog song={song} open={keyOpen} onClose={() => setKeyOpen(false)} onChanged={onTeamKeyChanged} />
        </>
      )}
      {!isOwn && canManage && (
        <Button size="sm" disabled={copySong.isPending || activeChurchId <= 0} onClick={() => copySong.mutate({ id: song.id, church_id: activeChurchId })}>
          <Copy className="mr-1.5 size-4" />{t("worship.songs.actions.copy")}
        </Button>
      )}
    </div>
  );
}
