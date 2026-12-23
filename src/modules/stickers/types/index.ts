import { ApiCollection, ApiMeta, ApiResource } from "@/types/Api";

export interface StickerItem {
  id: number;
  name: string;
  url: string;
  sort_order: number;
}

export interface StickerPackAttributes {
  name: string;
  church_id: number | null;
  church_name?: string | null;
  is_active: boolean;
  sort_order: number;
  stickers_count?: number;
  cover_url?: string | null;
  stickers?: StickerItem[];
  created_at: string;
  updated_at: string;
}

export type StickerPackResource = ApiResource<StickerPackAttributes>;
export type StickerPacksCollection = ApiCollection<StickerPackAttributes, ApiMeta<StickerPackResource>>;

export interface StickerPackFilters extends Record<string, unknown> {
  search?: string;
  page?: number;
  per_page?: number;
}

export interface CreateStickerPackData {
  name: string;
  is_active: boolean;
  sort_order?: number;
}

export type UpdateStickerPackData = Partial<CreateStickerPackData>;

export interface CreateStickerData {
  name: string;
  image: File;
}

export const stickerPackKeys = {
  all: ["sticker-packs"] as const,
  lists: () => ["sticker-packs", "lists"] as const,
  list: (filters: StickerPackFilters) => ["sticker-packs", "lists", filters] as const,
  details: () => ["sticker-packs", "detail"] as const,
  detail: (id: string | number) => ["sticker-packs", "detail", id] as const,
};
