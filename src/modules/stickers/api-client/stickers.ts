import { CrudApi } from "@/lib/api/CrudApi";
import type {
  CreateStickerData,
  CreateStickerPackData,
  StickerItem,
  StickerPackFilters,
  StickerPackResource,
  StickerPacksCollection,
  UpdateStickerPackData,
} from "../types";

class StickerPacksApi extends CrudApi<
  { data: StickerPackResource },
  StickerPacksCollection,
  StickerPackFilters,
  CreateStickerPackData,
  UpdateStickerPackData
> {
  constructor() {
    super("/api", "/sticker-packs");
  }

  /** La imagen va como archivo: no pasa por request(), que envía JSON. */
  async addSticker(packId: string | number, { name, image }: CreateStickerData): Promise<{ data: StickerItem }> {
    const form = new FormData();
    form.append("name", name);
    form.append("image", image, image.name);
    const res = await fetch(`/api/sticker-packs/${packId}/stickers`, { method: "POST", body: form });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw Object.assign(new Error(json.message || "Error"), json);
    return json;
  }

  async removeSticker(stickerId: number): Promise<void> {
    await this.request(`/stickers/${stickerId}`, { method: "DELETE" });
  }
}

export const stickerPacksApi = new StickerPacksApi();
