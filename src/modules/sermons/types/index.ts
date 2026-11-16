import { ApiCollection, ApiMeta, ApiResource } from "@/types/Api";

export interface SermonAttributes {
  church_id: number;
  sermon_series_id: number | null;
  title: string;
  speaker_name: string;
  preached_at: string;
  scripture_reference: string | null;
  description: string | null;
  video_url: string | null;
  audio_url: string | null;
  study_guide_url: string | null;
  duration_minutes: number | null;
  is_published: boolean;
  views_count: number;
  series?: { id: number; title: string } | null;
  created_at: string;
  updated_at: string;
}

export type SermonResource = ApiResource<SermonAttributes>;
export type SermonsCollection = ApiCollection<SermonAttributes, ApiMeta<SermonResource>>;

export interface SermonSeriesAttributes {
  church_id: number;
  title: string;
  description: string | null;
  is_published: boolean;
}

export type SermonSeriesCollection = ApiCollection<SermonSeriesAttributes>;

export interface SermonFilters extends Record<string, unknown> {
  search?: string;
  church_id?: number;
  sermon_series_id?: number;
  is_published?: string;
  page?: number;
  per_page?: number;
}

export interface CreateSermonData {
  church_id?: number;
  sermon_series_id?: number | null;
  title: string;
  speaker_name: string;
  preached_at: string;
  scripture_reference?: string | null;
  description?: string | null;
  video_url?: string | null;
  audio_url?: string | null;
  study_guide_url?: string | null;
  duration_minutes?: number | null;
  is_published?: boolean;
}

export type UpdateSermonData = Partial<CreateSermonData>;

export const sermonKeys = {
  all: ["sermons"] as const,
  lists: () => ["sermons", "lists"] as const,
  list: (filters: SermonFilters) => ["sermons", "lists", filters] as const,
  detail: (id: string | number) => ["sermons", "detail", id] as const,
  series: () => ["sermons", "series"] as const,
};
