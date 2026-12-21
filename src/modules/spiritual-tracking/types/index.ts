import { ApiCollection, ApiResource, BaseFilters } from "@/types/Api";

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
  spiritual_breakdown: SpiritualBreakdown;
  /** Correct answers in the daily challenge (0–100), null below 10 answers. */
  daily_challenge_accuracy: number | null;
  daily_challenge_answers: number;
}

export interface SpiritualTrackingSummaryMeta {
  summary?: {
    total_members: number;
    active_members: number;
    baptized_members: number;
    max_score: number;
  };
}

export type SpiritualTrackingResource = ApiResource<SpiritualTrackingAttributes>;
export type SpiritualTrackingCollection = ApiCollection<
  SpiritualTrackingAttributes,
  SpiritualTrackingSummaryMeta
>;

export interface SpiritualTrackingFilters extends BaseFilters {
  church_id?: number;
}
