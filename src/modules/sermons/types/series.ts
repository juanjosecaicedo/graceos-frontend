import { ApiCollection, ApiMeta, ApiResource } from "@/types/Api";

export interface SeriesAttributes {
  church_id: number;
  title: string;
  description: string | null;
  cover_url: string | null;
  is_published: boolean;
  sermons_count?: number;
  created_at: string;
  updated_at: string;
}

export type SeriesResource = ApiResource<SeriesAttributes>;
export type SeriesCollection = ApiCollection<SeriesAttributes, ApiMeta<SeriesResource>>;

export interface SeriesFilters extends Record<string, unknown> {
  search?: string;
  church_id?: number;
  page?: number;
  per_page?: number;
}

export interface CreateSeriesData {
  church_id: number;
  title: string;
  description: string | null;
  is_published: boolean;
}

/** La iglesia de una serie no cambia. */
export type UpdateSeriesData = Partial<Omit<CreateSeriesData, "church_id">>;
