import { ApiCollection, ApiResource } from "@/types/Api";
import { PrayerRequestCategory } from "./models";

export type PrayerEncouragementStatus = "published" | "pending" | "hidden";
export type PrayerEncouragementAction = "approve" | "hide";

export interface PrayerEncouragementAttributes {
  prayer_request_id: number;
  body: string;
  status: PrayerEncouragementStatus;
  status_label?: string;
  member_id: number;
  member?: { id: number; first_name: string; last_name: string; full_name: string; avatar_url?: string | null } | null;
  moderated_by?: number | null;
  moderated_by_name?: string | null;
  moderated_at?: string | null;
  created_at: string;
}

export interface PrayerRequestUpdateAttributes {
  prayer_request_id: number;
  body: string;
  created_at: string;
}

export interface PrayerInteractionAttributes {
  member_id: number;
  member?: { id: number; full_name: string; avatar_url?: string | null } | null;
  prayed_at: string;
}

type Collection<T> = ApiCollection<T>;
export type PrayerEncouragementResource = ApiResource<PrayerEncouragementAttributes>;
export type PrayerEncouragementsCollection = Collection<PrayerEncouragementAttributes>;
export type PrayerRequestUpdatesCollection = Collection<PrayerRequestUpdateAttributes>;
export type PrayerInteractionsCollection = Collection<PrayerInteractionAttributes>;

export interface PrayerRequestStatistics {
  active: number;
  urgent: number;
  needs_renewal: number;
  answered_this_month: number;
  pending_encouragements: number;
}

export interface PrayerWallSettings {
  church_id: number;
  intercessor_team_id: number | null;
  intercessor_team: { id: number; name: string } | null;
  notify_pastors: boolean;
  renewal_days: number;
  archive_after_days: number;
  encouragements_enabled: boolean;
  encouragements_require_review: boolean;
  encouragement_max_length: number;
  hidden_categories: PrayerRequestCategory[];
}

export type UpdatePrayerWallSettingsData = Partial<
  Omit<PrayerWallSettings, "church_id" | "intercessor_team">
> & { church_id: number };
