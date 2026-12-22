import { ApiCollection, ApiMeta, ApiResource } from "@/types/Api";

export type PrayerRequestVisibility = "public" | "pastoral_only" | "anonymous";
export type PrayerRequestStatus = "active" | "answered" | "archived";
export type PrayerRequestCategory =
  | "health" | "family" | "provision" | "work_studies"
  | "salvation" | "spiritual_life" | "other";

export const PRAYER_REQUEST_CATEGORIES: PrayerRequestCategory[] = [
  "health", "family", "provision", "work_studies", "salvation", "spiritual_life", "other",
];

export interface PrayerRequestMember {
  avatar_url?: string | null;
  id: number;
  first_name: string;
  last_name: string;
  full_name: string;
  email?: string | null;
  phone?: string | null;
}

export interface PrayerRequestAttributes {
  title: string;
  description: string;
  visibility: PrayerRequestVisibility;
  visibility_label?: string;
  category: PrayerRequestCategory;
  category_label?: string;
  is_urgent: boolean;
  urgent_notified_at: string | null;
  needs_renewal: boolean;
  renewal_requested_at: string | null;
  renewed_at: string | null;
  testimony_id: number | null;
  updates_count: number;
  encouragements_count: number;
  latest_update?: { id: number; body: string; created_at: string } | null;
  status: PrayerRequestStatus;
  status_label?: string;
  answered_at: string | null;
  answered_note: string | null;
  prayers_count: number;
  is_moderated: boolean;
  moderated_by: number | null;
  moderated_at: string | null;
  church_id: number;
  church?: { name: string } | null;
  member_id: number | null;
  member?: PrayerRequestMember | null;
  created_at: string;
  updated_at: string;
}

export type PrayerRequestResource = ApiResource<PrayerRequestAttributes>;
export type PrayerRequestsCollection = ApiCollection<
  PrayerRequestAttributes,
  ApiMeta<PrayerRequestResource>
>;
