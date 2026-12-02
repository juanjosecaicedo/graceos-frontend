"use client";

import { useState } from "react";
import { WandSparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useTranslation } from "@/context/i18n-context";
import { WorshipSongAnalysis } from "../../../types";
import { SongGeneratorDialog } from "./song-generator-dialog";

interface Props {
  churchId: number;
  onUse: (song: WorshipSongAnalysis) => void;
}

/** Entry to the smart importer above the new-song form. */
export function SongGeneratorCard({ churchId, onUse }: Props) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  return (
    <Card className="py-0">
      <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <WandSparkles className="size-5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-medium">{t("worship.songs.generator.title")}</p>
          <p className="text-sm text-muted-foreground">{t("worship.songs.generator.description")}</p>
        </div>
        <Button type="button" variant="outline" onClick={() => setOpen(true)}>
          <WandSparkles className="mr-1.5 size-4" />
          {t("worship.songs.generator.open")}
        </Button>
      </CardContent>
      <SongGeneratorDialog
        churchId={churchId}
        open={open}
        onClose={() => setOpen(false)}
        onUse={(song) => {
          onUse(song);
          setOpen(false);
        }}
      />
    </Card>
  );
}
