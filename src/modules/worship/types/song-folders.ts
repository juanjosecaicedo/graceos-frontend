import { ApiResource } from "@/types/Api";

export interface WorshipSongFolderAttributes {
  church_id: number;
  name: string;
  songs_count?: number;
}

export type WorshipSongFolderResource = ApiResource<WorshipSongFolderAttributes>;

export interface WorshipSongFolderList {
  data: WorshipSongFolderResource[];
}

export interface WorshipSongFolderFilters {
  church_id?: number;
  [key: string]: unknown;
}

export interface SaveWorshipSongFolderPayload {
  church_id?: number;
  name: string;
}
