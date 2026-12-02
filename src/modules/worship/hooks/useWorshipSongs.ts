"use client";

import { useQuery } from "@tanstack/react-query";
import { worshipSongFoldersApi, worshipSongsApi } from "../api-client";
import { WorshipSongFilters, worshipKeys } from "../types";

export function useWorshipSongs(filters: WorshipSongFilters) {
  return useQuery({
    queryKey: worshipKeys.songList(filters),
    queryFn: () => worshipSongsApi.index(filters),
    enabled: Boolean(filters.church_id && filters.church_id > 0),
  });
}

export function useWorshipSongFacets(churchId: number, scope: "own" | "shared") {
  return useQuery({
    queryKey: worshipKeys.songFacets(churchId, scope),
    queryFn: () => worshipSongsApi.getFacets(churchId, scope),
    enabled: churchId > 0,
  });
}

export function useWorshipSong(id: string | number | undefined, key?: string) {
  return useQuery({
    queryKey: worshipKeys.songDetail(id ?? "", key),
    queryFn: () => worshipSongsApi.getByKey(id!, key),
    enabled: Boolean(id),
  });
}

export function useWorshipSongFiles(songId: string | number | undefined, enabled = true) {
  return useQuery({
    queryKey: worshipKeys.songFiles(songId ?? ""),
    queryFn: () => worshipSongsApi.getFiles(songId!),
    enabled: Boolean(songId) && enabled,
  });
}

export function useWorshipSongFolders(churchId: number) {
  return useQuery({
    queryKey: worshipKeys.songFolders(churchId),
    queryFn: () => worshipSongFoldersApi.index({ church_id: churchId }),
    enabled: churchId > 0,
  });
}
