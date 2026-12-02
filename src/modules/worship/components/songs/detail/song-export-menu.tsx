"use client";

import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useTranslation } from "@/context/i18n-context";
import { worshipSongsApi } from "../../../api-client";

export function SongExportMenu({ songId }: { songId: string | number }) {
  const { t } = useTranslation();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button size="sm" variant="outline"><Download className="mr-1.5 size-4" />{t("worship.songs.export.action")}</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem asChild>
          <a href={worshipSongsApi.exportUrl(songId, "chordpro")} download>{t("worship.songs.export.chordpro")}</a>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <a href={worshipSongsApi.exportUrl(songId, "text")} download>{t("worship.songs.export.text")}</a>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
