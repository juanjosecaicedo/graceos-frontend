"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import { worshipSongFoldersApi } from "../api-client";
import { worshipKeys } from "../types";

const POSITION = { position: "top-right" as const };

export function useWorshipSongFolderMutations(churchId: number) {
  const qc = useQueryClient();
  const { t } = useTranslation();
  const refresh = () => {
    qc.invalidateQueries({ queryKey: worshipKeys.songFolders(churchId) });
    qc.invalidateQueries({ queryKey: worshipKeys.songs() });
  };
  const onError = (e: Error) => toast.error(e.message, POSITION);

  const createFolder = useMutation({
    mutationFn: (name: string) => worshipSongFoldersApi.create({ church_id: churchId, name }),
    onSuccess: () => { refresh(); toast.success(t("worship.toasts.folder_created"), POSITION); },
    onError,
  });

  const renameFolder = useMutation({
    mutationFn: ({ id, name }: { id: string | number; name: string }) => worshipSongFoldersApi.update(id, { name }),
    onSuccess: () => { refresh(); toast.success(t("worship.toasts.folder_updated"), POSITION); },
    onError,
  });

  const deleteFolder = useMutation({
    mutationFn: (id: string | number) => worshipSongFoldersApi.delete(id),
    onSuccess: () => { refresh(); toast.success(t("worship.toasts.folder_deleted"), POSITION); },
    onError,
  });

  const addSongs = useMutation({
    mutationFn: ({ id, songIds }: { id: string | number; songIds: number[] }) => worshipSongFoldersApi.addSongs(id, songIds),
    onSuccess: () => { refresh(); toast.success(t("worship.toasts.folder_songs_added"), POSITION); },
    onError,
  });

  const removeSongs = useMutation({
    mutationFn: ({ id, songIds }: { id: string | number; songIds: number[] }) => worshipSongFoldersApi.removeSongs(id, songIds),
    onSuccess: () => { refresh(); toast.success(t("worship.toasts.folder_songs_removed"), POSITION); },
    onError,
  });

  return { createFolder, renameFolder, deleteFolder, addSongs, removeSongs };
}
