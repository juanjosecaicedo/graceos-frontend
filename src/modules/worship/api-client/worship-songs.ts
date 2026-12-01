import { CrudApi } from "@/lib/api/CrudApi";
import {
  SaveWorshipSongPayload,
  WorshipSongCollection,
  WorshipSongFacets,
  WorshipSongFileResource,
  WorshipSongFilters,
  WorshipSongResource,
} from "../types";

export class WorshipSongsApi extends CrudApi<
  { data: WorshipSongResource },
  WorshipSongCollection,
  WorshipSongFilters,
  SaveWorshipSongPayload,
  SaveWorshipSongPayload
> {
  constructor() {
    super("/api/worship/", "songs");
  }

  getByKey(id: string | number, key?: string) {
    const qs = key ? `?key=${encodeURIComponent(key)}` : "";
    return this.request<{ data: WorshipSongResource }>(`songs/${id}${qs}`);
  }

  getFacets(church_id: number, scope: "own" | "shared") {
    const qs = this.createQueryStringFromFilters({ church_id, scope });
    return this.request<{ data: WorshipSongFacets }>(`songs/facets?${qs}`);
  }

  copy(id: string | number, church_id: number) {
    return this.request<{ data: WorshipSongResource }>(`songs/${id}/copy`, {
      method: "POST",
      body: JSON.stringify({ church_id }),
    });
  }

  getFiles(songId: string | number) {
    return this.request<{ data: WorshipSongFileResource[] }>(`songs/${songId}/files`);
  }

  uploadFile(songId: string | number, file: File, name?: string) {
    const form = new FormData();
    form.append("file", file, file.name);
    if (name?.trim()) form.append("name", name.trim());
    return this.request<{ data: WorshipSongFileResource }>(`songs/${songId}/files`, {
      method: "POST",
      body: form,
    });
  }

  addLink(songId: string | number, payload: { name: string; url: string }) {
    return this.request<{ data: WorshipSongFileResource }>(`songs/${songId}/files`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  deleteFile(fileId: string | number) {
    return this.request<{ message: string }>(`song-files/${fileId}`, {
      method: "DELETE",
    });
  }
}

export const worshipSongsApi = new WorshipSongsApi();
