import {
  PrayerRequestStatus,
  PrayerRequestVisibility,
} from "./models";

export interface PrayerRequestFilters extends Record<string, unknown> {
  search?: string;
  status?: PrayerRequestStatus;
  visibility?: PrayerRequestVisibility;
  church_id?: number;
  sort_by?: "created_at" | "updated_at" | "prayers_count" | "answered_at" | "title";
  sort_order?: "asc" | "desc";
  page?: number;
  per_page?: number;
}

export interface CreatePrayerRequestData {
  church_id?: number;
  member_id: number;
  title: string;
  description: string;
  visibility?: PrayerRequestVisibility;
}

export interface UpdatePrayerRequestData {
  title?: string;
  description?: string;
  visibility?: PrayerRequestVisibility;
  status?: PrayerRequestStatus;
  answered_note?: string | null;
}

export type PrayerRequestModerateAction = "approve" | "archive" | "unarchive";

export interface ModeratePrayerRequestData {
  action: PrayerRequestModerateAction;
}

export interface AnswerPrayerRequestData {
  answered_note?: string | null;
}
