import { KidAlertReason } from "./models";
import { KidsCheckinSettings } from "./station";

export interface KidRoomFilters extends Record<string, unknown> {
  church_id?: number;
  active_only?: boolean;
}

export interface KidRoomData {
  church_id: number;
  name: string;
  min_age_months: number;
  max_age_months: number;
  capacity?: number | null;
  kids_per_teacher?: number | null;
  team_id?: number | null;
  location?: string | null;
  is_active?: boolean;
  sort_order?: number;
}

export interface StationCheckinData {
  family_id: number;
  service_id?: number | null;
  children: { member_id: number; kid_room_id?: number | null; note?: string | null }[];
}

export interface KidAlertData {
  reason: KidAlertReason;
  message?: string | null;
}

export interface KidCheckoutData {
  code?: string;
  person_id?: number;
  unlisted_name?: string;
}

export type UpdateKidsCheckinSettingsData = Partial<Omit<KidsCheckinSettings, "church_id">> & { church_id: number };
