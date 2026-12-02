import { CrudApi } from "@/lib/api/CrudApi";
import {
  SaveWorshipSongFolderPayload,
  WorshipSongFolderFilters,
  WorshipSongFolderList,
  WorshipSongFolderResource,
} from "../types";

export class WorshipSongFoldersApi extends CrudApi<
  { data: WorshipSongFolderResource },
  WorshipSongFolderList,
  WorshipSongFolderFilters,
  SaveWorshipSongFolderPayload,
  SaveWorshipSongFolderPayload
> {
  constructor() {
    super("/api/worship/", "song-folders");
  }

  addSongs(folderId: string | number, song_ids: number[]) {
    return this.request<{ data: WorshipSongFolderResource }>(`song-folders/${folderId}/songs`, {
      method: "POST",
      body: JSON.stringify({ song_ids }),
    });
  }

  removeSongs(folderId: string | number, song_ids: number[]) {
    return this.request<{ data: WorshipSongFolderResource }>(`song-folders/${folderId}/songs`, {
      method: "DELETE",
      body: JSON.stringify({ song_ids }),
    });
  }
}

export const worshipSongFoldersApi = new WorshipSongFoldersApi();
