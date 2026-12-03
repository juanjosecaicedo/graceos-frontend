"use client";

import { useMemo } from "react";
import { useTableUrlState } from "@/hooks/use-table-url-state";
import { WorshipSongFilters } from "../../../types";

const SONGS_SCHEMA = {
  scope: { type: "string", defaultValue: "own", allowedValues: ["own", "shared"] },
  folder_id: { type: "string", defaultValue: "all" },
  key: { type: "string", defaultValue: "all" },
  theme: { type: "string", defaultValue: "all" },
  artist: { type: "string", defaultValue: "all" },
  source_church_id: { type: "string", defaultValue: "all" },
  tempo_min: { type: "string", defaultValue: "" },
  tempo_max: { type: "string", defaultValue: "" },
} as const;

const chosen = (value: string) => (value && value !== "all" ? value : undefined);

/** The library filters, kept in the URL, turned into the query the API expects. */
export function useSongsListFilters(churchId: number) {
  const urlState = useTableUrlState({ schema: SONGS_SCHEMA, defaultPage: 1, defaultPageSize: 10 });
  const scope = (urlState.filters.scope === "shared" ? "shared" : "own") as "own" | "shared";
  const isShared = scope === "shared";
  const f = urlState.filters;

  const filters = useMemo<WorshipSongFilters>(() => ({
    church_id: churchId,
    scope,
    search: urlState.search || undefined,
    key: chosen(f.key),
    theme: chosen(f.theme),
    artist: chosen(f.artist),
    folder_id: !isShared && chosen(f.folder_id) ? Number(f.folder_id) : undefined,
    source_church_id: isShared && chosen(f.source_church_id) ? Number(f.source_church_id) : undefined,
    tempo_min: f.tempo_min ? Number(f.tempo_min) : undefined,
    tempo_max: f.tempo_max ? Number(f.tempo_max) : undefined,
    page: urlState.page,
    per_page: urlState.perPage,
  }), [churchId, scope, isShared, urlState.search, f, urlState.page, urlState.perPage]);

  return { urlState, scope, isShared, filters };
}
