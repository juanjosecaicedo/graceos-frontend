import {
  PrayerRequestCategory,
  PrayerRequestStatus,
  PrayerRequestVisibility,
} from "./models";

export interface PrayerRequestFilters extends Record<string, unknown> {
  search?: string;
  status?: PrayerRequestStatus;
  visibility?: PrayerRequestVisibility;
  church_id?: number;
  category?: PrayerRequestCategory;
  is_urgent?: boolean;
  needs_renewal?: boolean;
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
  category?: PrayerRequestCategory;
  is_urgent?: boolean;
}

export interface UpdatePrayerRequestData {
  title?: string;
  description?: string;
  visibility?: PrayerRequestVisibility;
  status?: PrayerRequestStatus;
  answered_note?: string | null;
  category?: PrayerRequestCategory;
  is_urgent?: boolean;
}

export type PrayerRequestModerateAction = "approve" | "archive" | "unarchive";

export interface ModeratePrayerRequestData {
  action: PrayerRequestModerateAction;
}

export interface AnswerPrayerRequestData {
  answered_note?: string | null;
  share_as_testimony?: boolean;
  testimony_anonymous?: boolean;
}
