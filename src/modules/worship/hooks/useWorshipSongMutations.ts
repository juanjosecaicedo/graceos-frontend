"use client";

import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/lib/toast";
import { useTranslation } from "@/context/i18n-context";
import { ApiRequestError } from "@/lib/api/baseApi";
import { worshipSongsApi } from "../api-client";
import { SaveWorshipSongPayload, worshipKeys } from "../types";

export function useWorshipSongMutations(songId?: string | number) {
  const qc = useQueryClient();
  const router = useRouter();
  const { t, locale } = useTranslation();

  const createSong = useMutation({
    mutationFn: (payload: SaveWorshipSongPayload) => worshipSongsApi.create(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: worshipKeys.songs() });
      toast.success(t("worship.toasts.song_created"), { position: "top-right" });
    },
    onError: (e: Error) => toast.error(e.message, { position: "top-right" }),
  });

  const updateSong = useMutation({
    mutationFn: ({ id, payload }: { id: string | number; payload: SaveWorshipSongPayload }) =>
      worshipSongsApi.patch(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: worshipKeys.songs() });
      toast.success(t("worship.toasts.song_updated"), { position: "top-right" });
    },
    onError: (e: Error) => toast.error(e.message, { position: "top-right" }),
  });

  const deleteSong = useMutation({
    mutationFn: (id: string | number) => worshipSongsApi.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: worshipKeys.songs() });
      toast.success(t("worship.toasts.song_deleted"), { position: "top-right" });
    },
    onError: (e: Error) => toast.error(e.message, { position: "top-right" }),
  });

  const copySong = useMutation({
    mutationFn: ({ id, church_id }: { id: string | number; church_id: number }) =>
      worshipSongsApi.copy(id, church_id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: worshipKeys.songs() });
      toast.success(t("worship.toasts.song_copied"), { position: "top-right" });
    },
    onError: (e: Error) => {
      if (e instanceof ApiRequestError && e.status === 409) {
        const existingId = (e.details as { existing_song_id?: number | string } | undefined)?.existing_song_id;
        if (existingId) {
          toast.error(e.message, {
            position: "top-right",
            action: {
              label: t("worship.songs.actions.open_existing"),
              onClick: () => router.push(`/${locale}/worship/songs/${existingId}`),
            },
          });
          return;
        }
      }
      toast.error(e.message, { position: "top-right" });
    },
  });

  const uploadFile = useMutation({
    mutationFn: ({ id, file, name }: { id: string | number; file: File; name?: string }) =>
      worshipSongsApi.uploadFile(id, file, name),
    onSuccess: () => {
      if (songId) qc.invalidateQueries({ queryKey: worshipKeys.songFiles(songId) });
      toast.success(t("worship.toasts.file_added"), { position: "top-right" });
    },
    onError: (e: Error) => toast.error(e.message, { position: "top-right" }),
  });

  const addLink = useMutation({
    mutationFn: ({ id, name, url }: { id: string | number; name: string; url: string }) =>
      worshipSongsApi.addLink(id, { name, url }),
    onSuccess: () => {
      if (songId) qc.invalidateQueries({ queryKey: worshipKeys.songFiles(songId) });
      toast.success(t("worship.toasts.file_added"), { position: "top-right" });
    },
    onError: (e: Error) => toast.error(e.message, { position: "top-right" }),
  });

  const deleteFile = useMutation({
    mutationFn: (fileId: string | number) => worshipSongsApi.deleteFile(fileId),
    onSuccess: () => {
      if (songId) qc.invalidateQueries({ queryKey: worshipKeys.songFiles(songId) });
      toast.success(t("worship.toasts.file_deleted"), { position: "top-right" });
    },
    onError: (e: Error) => toast.error(e.message, { position: "top-right" }),
  });

  return { createSong, updateSong, deleteSong, copySong, uploadFile, addLink, deleteFile };
}
