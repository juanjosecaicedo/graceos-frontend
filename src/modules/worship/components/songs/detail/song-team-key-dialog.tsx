"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useTranslation } from "@/context/i18n-context";
import { useWorshipSongToolsMutations } from "../../../hooks/useWorshipSongToolsMutations";
import { WorshipSongResource } from "../../../types";
import { sameModeKeys } from "../../../utils/chordpro";

interface Props {
  song: WorshipSongResource;
  open: boolean;
  onClose: () => void;
  onChanged: () => void;
}

/** Moves the song to a new key for everyone. Personal capos are not touched. */
export function SongTeamKeyDialog({ song, open, onClose, onChanged }: Props) {
  const { t } = useTranslation();
  const a = song.attributes;
  const [key, setKey] = useState(a.default_key);
  const { changeKey } = useWorshipSongToolsMutations(song.id);

  const save = async () => {
    await changeKey.mutateAsync({ id: song.id, key });
    onChanged();
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("worship.songs.team_key.title")}</DialogTitle>
          <DialogDescription>{t("worship.songs.team_key.description")}</DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-6 gap-2" role="radiogroup" aria-label={t("worship.songs.columns.key")}>
          {sameModeKeys(a.default_key).map((k) => (
            <Button key={k} type="button" role="radio" aria-checked={k === key} variant={k === key ? "default" : "outline"} onClick={() => setKey(k)}>
              {k}
            </Button>
          ))}
        </div>
        <p className="text-xs text-muted-foreground">{t("worship.songs.team_key.original", { key: a.original_key ?? a.default_key })}</p>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>{t("worship.common.cancel")}</Button>
          <Button disabled={key === a.default_key || changeKey.isPending} onClick={save}>
            {t("worship.songs.team_key.confirm", { key })}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
