"use client";

import { useState } from "react";
import { ExternalLink, FileText, Link2, Music, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";
import { WorshipSongFileResource } from "../../types";
import { formatFileSize } from "../../utils/date";
import { SongLinkDialog } from "./song-link-dialog";

interface Props {
  file: WorshipSongFileResource;
  canManage: boolean;
  isDeleting: boolean;
  onDelete: () => void;
  onRename: (vals: { name: string; url?: string }) => Promise<unknown>;
}

export function SongFileRow({ file, canManage, isDeleting, onDelete, onRename }: Props) {
  const { t } = useTranslation();
  const [editing, setEditing] = useState(false);
  const a = file.attributes;
  const isLink = a.kind === "link";

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3">
      <div className="flex items-center gap-2.5">
        {a.kind === "audio" ? <Music className="size-4 text-primary" /> : isLink ? <Link2 className="size-4 text-primary" /> : <FileText className="size-4 text-muted-foreground" />}
        <div>
          <a href={a.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm font-medium hover:underline">
            {a.name}<ExternalLink className="size-3.5" />
          </a>
          {a.size && <p className="text-xs text-muted-foreground">{formatFileSize(a.size)}</p>}
        </div>
      </div>
      <div className="flex items-center gap-1">
        {a.kind === "audio" && <audio controls src={a.url} className="h-8 max-w-[220px]" />}
        {canManage && (
          <>
            <Button variant="ghost" size="icon" onClick={() => setEditing(true)} aria-label={t("worship.songs.files.rename")}>
              <Pencil className="size-4" />
            </Button>
            <Button variant="ghost" size="icon" disabled={isDeleting} onClick={onDelete} aria-label={t("worship.common.delete")}>
              <Trash2 className="size-4 text-destructive" />
            </Button>
          </>
        )}
      </div>
      <SongLinkDialog
        open={editing}
        isSaving={false}
        initial={{ name: a.name, url: isLink ? a.url : "" }}
        nameOnly={!isLink}
        onClose={() => setEditing(false)}
        onSave={async (vals) => { await onRename(isLink ? vals : { name: vals.name }); }}
      />
    </div>
  );
}
