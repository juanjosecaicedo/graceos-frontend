"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import { worshipSongsApi } from "../api-client";
import { worshipKeys } from "../types";

const POSITION = { position: "top-right" as const };

/** Team key, import and file renaming: the song tools that sit beside the CRUD. */
export function useWorshipSongToolsMutations(songId?: string | number) {
  const qc = useQueryClient();
  const { t } = useTranslation();
  const onError = (e: Error) => toast.error(e.message, POSITION);

  const changeKey = useMutation({
    mutationFn: ({ id, key }: { id: string | number; key: string }) => worshipSongsApi.changeKey(id, key),
    onSuccess: (_data, { key }) => {
      qc.invalidateQueries({ queryKey: worshipKeys.songs() });
      toast.success(t("worship.toasts.song_key_changed", { key }), POSITION);
    },
    onError,
  });

  const importSongs = useMutation({
    mutationFn: ({ churchId, files, folderId }: { churchId: number; files: File[]; folderId?: number }) =>
      worshipSongsApi.importFiles(churchId, files, folderId),
    onSuccess: (result) => {
      qc.invalidateQueries({ queryKey: worshipKeys.songs() });
      toast.success(t("worship.toasts.songs_imported", { count: result.meta.imported }), POSITION);
    },
    onError,
  });

  const renameFile = useMutation({
    mutationFn: ({ fileId, name, url }: { fileId: string | number; name: string; url?: string }) =>
      worshipSongsApi.renameFile(fileId, { name, ...(url ? { url } : {}) }),
    onSuccess: () => {
      if (songId) qc.invalidateQueries({ queryKey: worshipKeys.songFiles(songId) });
      toast.success(t("worship.toasts.file_renamed"), POSITION);
    },
    onError,
  });

  return { changeKey, importSongs, renameFile };
}
