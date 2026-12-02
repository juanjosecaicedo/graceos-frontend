import { ApiCollection, ApiResource } from "@/types/Api";

export type WorshipSongVisibility = "private" | "shared";
export type WorshipSongFileKind = "audio" | "document" | "image" | "link";

export interface WorshipSongPart {
  name: string;
  repeat: number;
}

export interface WorshipSongAttributes {
  church_id: number;
  church_name?: string;
  visibility: WorshipSongVisibility;
  source_song_id: number | null;
  title: string;
  artist: string | null;
  default_key: string;
  original_key: string;
  /** Capo the team plays the song with (0-11). */
  capo?: number | null;
  tempo: number | null;
  time_signature: string | null;
  themes: string[];
  ccli_number: string | null;
  copyright: string | null;
  structure: WorshipSongPart[];
  description?: string | null;
  section_notes?: Record<string, string | null>;
  folder_ids?: number[];
  files_count?: number;
  lyric_match?: string;
  content?: string | null;
  key?: string;
}

export type WorshipSongResource = ApiResource<WorshipSongAttributes>;
export type WorshipSongCollection = ApiCollection<WorshipSongAttributes>;

export interface WorshipSongFilters {
  church_id?: number;
  scope?: "own" | "shared";
  search?: string;
  key?: string;
  theme?: string;
  artist?: string;
  folder_id?: number;
  source_church_id?: number;
  tempo_min?: number;
  tempo_max?: number;
  page?: number;
  per_page?: number;
  [key: string]: unknown;
}

export interface WorshipSongFacets {
  keys: string[];
  themes: string[];
  artists: string[];
  churches: { id: number; name: string }[];
  tempo: { min: number | null; max: number | null };
}

export interface SaveWorshipSongPayload {
  church_id?: number;
  visibility?: WorshipSongVisibility;
  title: string;
  artist?: string | null;
  default_key: string;
  capo?: number | null;
  tempo?: number | null;
  time_signature?: string | null;
  themes?: string[];
  ccli_number?: string | null;
  copyright?: string | null;
  description?: string | null;
  content?: string | null;
  structure?: WorshipSongPart[];
  section_notes?: Record<string, string>;
  folder_ids?: number[];
}

export interface WorshipSongImportResult {
  data: WorshipSongResource[];
  meta: { imported: number; invalid: string[]; pdf_supported?: boolean };
}

export type WorshipSongExportFormat = "chordpro" | "text";

export interface WorshipSongFileAttributes {
  worship_song_id: number;
  kind: WorshipSongFileKind;
  name: string;
  mime_type: string | null;
  size: number | null;
  url: string;
}

export type WorshipSongFileResource = ApiResource<WorshipSongFileAttributes>;
