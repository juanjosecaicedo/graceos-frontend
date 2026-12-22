import { ApiCollection, ApiMeta, ApiResource } from "@/types/Api";

export type PrayerRequestVisibility = "public" | "pastoral_only" | "anonymous";
export type PrayerRequestStatus = "active" | "answered" | "archived";

export interface PrayerRequestMember {
  id: number;
  first_name: string;
  last_name: string;
  full_name: string;
  email?: string | null;
  phone?: string | null;
  color?: string | null;
  avatar_url?: string | null;
}

export interface PrayerRequestAttributes {
  title: string;
  description: string;
  visibility: PrayerRequestVisibility;
  visibility_label?: string;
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
