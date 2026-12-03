import { CrudApi } from "@/lib/api/CrudApi";
import {
  SaveWorshipSongPayload,
  WorshipSongCollection,
  WorshipSongExportFormat,
  WorshipSongImportResult,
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

  changeKey(id: string | number, key: string) {
    return this.request<{ data: WorshipSongResource }>(`songs/${id}/key`, {
      method: "PUT",
      body: JSON.stringify({ key }),
    });
  }

  importFiles(church_id: number, files: File[], folder_id?: number) {
    const form = new FormData();
    form.append("church_id", String(church_id));
    if (folder_id) form.append("folder_id", String(folder_id));
    files.forEach((file) => form.append("files[]", file, file.name));
    return this.request<WorshipSongImportResult>("songs/import", { method: "POST", body: form });
  }

  exportUrl(id: string | number, format: WorshipSongExportFormat) {
    return `${this.baseUrl}songs/${id}/export?format=${format}`;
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

  renameFile(fileId: string | number, payload: { name: string; url?: string }) {
    return this.request<{ data: WorshipSongFileResource }>(`song-files/${fileId}`, {
      method: "PATCH",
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
