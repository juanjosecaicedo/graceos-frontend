import { WorshipSetlistItemType } from "./plans";

export interface WorshipPlanFilters {
  church_id?: number;
  from?: string;
  to?: string;
  page?: number;
  per_page?: number;
  [key: string]: unknown;
}

export interface WorshipPlanSource {
  type: "event" | "service";
  event_id: number | null;
  service_id: number | null;
  date: string;
  title: string;
  starts_at: string;
}

export interface WorshipAvailabilityEntry {
  member_id: number;
  status: "available" | "unavailable" | "busy";
  detail: string | null;
  starts_at: string | null;
  ends_at: string | null;
}

export interface StoreWorshipPlanPayload {
  church_id: number;
  event_id?: number | null;
  service_id?: number | null;
  date?: string | null;
  title?: string | null;
  notes?: string | null;
}

export interface ReplaceWorshipSetlistItem {
  type: WorshipSetlistItemType;
  song_id?: number | null;
  title?: string | null;
  description?: string | null;
  key?: string | null;
  duration_minutes?: number | null;
  lead_member_id?: number | null;
}
