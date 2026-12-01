"use client";

import { useRef, useState } from "react";
import { ExternalLink, FileText, Link2, Music, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTranslation } from "@/context/i18n-context";
import { useWorshipSongFiles } from "../../hooks/useWorshipSongs";
import { useWorshipSongMutations } from "../../hooks/useWorshipSongMutations";
import { formatFileSize } from "../../utils/date";
import { SongLinkDialog } from "./song-link-dialog";

const MAX_FILE_BYTES = 25 * 1024 * 1024;
const ACCEPTED_TYPES = "audio/*,application/pdf,image/*,.txt,.pro,.cho,.chordpro,.doc,.docx";

interface Props { songId: string; canManage: boolean; }

export function SongFilesCard({ songId, canManage }: Props) {
  const { t } = useTranslation();
  const fileRef = useRef<HTMLInputElement>(null);
  const [linkOpen, setLinkOpen] = useState(false);
  const { data } = useWorshipSongFiles(songId);
  const { uploadFile, addLink, deleteFile } = useWorshipSongMutations(songId);
  const files = data?.data ?? [];

  return (
    <Card>
      <CardHeader className="flex flex-wrap flex-row items-center justify-between gap-2">
        <CardTitle className="text-base">{t("worship.songs.files.title")}</CardTitle>
        {canManage && (
          <div className="flex gap-2">
            <input
              ref={fileRef}
              type="file"
              accept={ACCEPTED_TYPES}
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (!f) return;
                if (f.size > MAX_FILE_BYTES) {
                  toast.error(t("worship.songs.files.max_size_error"), { position: "top-right" });
                  return;
                }
                uploadFile.mutate({ id: songId, file: f });
              }}
            />
            <Button size="sm" variant="outline" disabled={uploadFile.isPending} onClick={() => fileRef.current?.click()}>
              <Upload className="mr-1.5 size-4" />{t("worship.songs.files.upload")}
            </Button>
            <Button size="sm" variant="outline" onClick={() => setLinkOpen(true)}>
              <Link2 className="mr-1.5 size-4" />{t("worship.songs.files.add_link")}
            </Button>
          </div>
        )}
      </CardHeader>
      <CardContent className="space-y-2">
        {files.length === 0 ? (
          <p className="py-4 text-sm text-muted-foreground">{t("worship.songs.files.empty")}</p>
        ) : files.map((file) => {
          const a = file.attributes;
          return (
            <div key={file.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3">
              <div className="flex items-center gap-2.5">
                {a.kind === "audio" ? <Music className="size-4 text-primary" /> : a.kind === "link" ? <Link2 className="size-4 text-primary" /> : <FileText className="size-4 text-muted-foreground" />}
                <div>
                  <a href={a.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm font-medium hover:underline">
                    {a.name}<ExternalLink className="size-3.5" />
                  </a>
                  {a.size && <p className="text-xs text-muted-foreground">{formatFileSize(a.size)}</p>}
                </div>
              </div>
              <div className="flex items-center gap-2">
                {a.kind === "audio" && <audio controls src={a.url} className="h-8 max-w-[220px]" />}
                {canManage && (
                  <Button variant="ghost" size="icon" disabled={deleteFile.isPending} onClick={() => deleteFile.mutate(file.id)} aria-label={t("worship.common.delete")}>
                    <Trash2 className="size-4 text-destructive" />
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </CardContent>
      <SongLinkDialog
        open={linkOpen}
        isSaving={addLink.isPending}
        onClose={() => setLinkOpen(false)}
        onSave={async (vals) => { await addLink.mutateAsync({ id: songId, ...vals }); }}
      />
    </Card>
  );
}
