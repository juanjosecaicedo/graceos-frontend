import { ApiCollection, ApiResource } from "@/types/Api";

export interface SpiritualBreakdown {
  event_attendance: number;
  service_attendance: number;
  seniority: number;
  team: number;
  pastor: number;
  church_responsible: number;
  baptized: number;
  /** Correct answers in the daily challenge (last 90 days, at least 10 answers). */
  daily_challenge: number;
}

export interface SpiritualTrackingAttributes {
  first_name: string;
  last_name: string;
  full_name: string;
  status: "active" | "inactive" | "transferred";
  spiritual_level?: string | null;
  color?: string | null;
  avatar_url?: string | null;
  membership_date: string | null;
  baptized: boolean;
  is_pastor: boolean;
  church_id: number;
  spiritual_score: number;
  /** Events, services, teams and daily challenge; leaves out seniority, baptism and positions. */
  participation_score: number;
  spiritual_breakdown: SpiritualBreakdown;
  /** Correct answers in the daily challenge (0–100), null below 10 answers. */
  daily_challenge_accuracy: number | null;
  daily_challenge_answers: number;
  event_attendance_count: number;
  service_attendance_count: number;
}

export type SpiritualLevel = "new_believer" | "growing" | "mature" | "leader";
/** Filter value for members without any of the levels above. */
export type SpiritualLevelFilter = SpiritualLevel | "unassigned";

/** Totals of the whole church, whatever filters are applied. */
export interface SpiritualTrackingSummary {
  total_members: number;
  active_members: number;
  baptized_members: number;
  not_baptized_members: number;
  without_participation: number;
  without_attendance: number;
  levels: Record<SpiritualLevelFilter, number>;
  max_score: number;
  max_participation: number;
}

export interface SpiritualTrackingSummaryMeta {
  summary?: SpiritualTrackingSummary;
}

export type SpiritualTrackingResource = ApiResource<SpiritualTrackingAttributes>;
export type SpiritualTrackingCollection = ApiCollection<
  SpiritualTrackingAttributes,
  SpiritualTrackingSummaryMeta
>;

export interface SpiritualTrackingFilters {
  church_id?: number;
  search?: string;
  page?: number;
  per_page?: number;
  sort_by?: string;
  sort_order?: "asc" | "desc";
  status?: string;
  spiritual_level?: string;
  baptized?: 0 | 1;
  has_participation?: 0 | 1;
  [key: string]: unknown;
}
