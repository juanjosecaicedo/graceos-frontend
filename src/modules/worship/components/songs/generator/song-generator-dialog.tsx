"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useTranslation } from "@/context/i18n-context";
import { WorshipSongAnalysis } from "../../../types";
import { SongGeneratorInput } from "./song-generator-input";
import { SongGeneratorPreview } from "./song-generator-preview";

interface Props {
  churchId: number;
  open: boolean;
  onClose: () => void;
  onUse: (song: WorshipSongAnalysis) => void;
}

/** Two steps: paste or upload the song, then review what was read before using it. */
export function SongGeneratorDialog({ churchId, open, onClose, onUse }: Props) {
  const { t } = useTranslation();
  const [song, setSong] = useState<WorshipSongAnalysis | null>(null);

  const close = () => {
    setSong(null);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && close()}>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>{t(song ? "worship.songs.generator.review_title" : "worship.songs.generator.title")}</DialogTitle>
          <DialogDescription>
            {t(song ? "worship.songs.generator.review_description" : "worship.songs.generator.input_description")}
          </DialogDescription>
        </DialogHeader>
        {song ? (
          <>
            <SongGeneratorPreview song={song} />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setSong(null)}>
                {t("worship.songs.generator.back")}
              </Button>
              <Button type="button" onClick={() => { onUse(song); setSong(null); }}>
                {t("worship.songs.generator.use")}
              </Button>
            </DialogFooter>
          </>
        ) : (
          <SongGeneratorInput churchId={churchId} onCancel={close} onAnalyzed={setSong} />
        )}
      </DialogContent>
    </Dialog>
  );
}
