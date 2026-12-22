import { ApiCollection, ApiResource } from "@/types/Api";

export interface KidRoomAttributes {
  church_id: number;
  name: string;
  min_age_months: number;
  max_age_months: number;
  capacity: number | null;
  kids_per_teacher: number | null;
  team_id: number | null;
  team?: { id: number; name: string };
  location: string | null;
  is_active: boolean;
  sort_order: number;
  occupancy?: number;
  created_at: string | null;
}
export type KidRoomResource = ApiResource<KidRoomAttributes>;
export type KidRoomCollection = ApiCollection<KidRoomAttributes>;

export type KidCheckinStatus = "pre_checked" | "checked_in" | "checked_out";
export type KidAlertReason = "crying" | "diaper" | "feeling_sick" | "other";

export interface KidGuardianAlert {
  id: number;
  kid_checkin_id: number;
  reason: KidAlertReason;
  reason_label: string;
  message: string | null;
  status: "sent" | "on_my_way" | "unavailable";
  status_label: string;
  responded_by: string | null;
  responded_at: string | null;
  created_at: string | null;
}

export interface KidCheckinAttributes {
  member_id: number;
  child: { id: number; first_name: string; last_name: string; full_name: string; age_months: number | null } | null;
  room: { id: number; name: string; location: string | null } | null;
  status: KidCheckinStatus;
  status_label: string;
  note: string | null;
  allergies: string | null;
  medical_notes: string | null;
  checked_in_at: string | null;
  checked_out_at: string | null;
  picked_up_by_name: string | null;
  open_alert: KidGuardianAlert | null;
}
export type KidCheckinResource = ApiResource<KidCheckinAttributes>;

export interface KidCheckinBatchAttributes {
  church_id: number;
  family?: { id: number; name: string };
  service?: { id: number; name: string; start_time: string };
  service_date: string;
  pickup_code?: string;
  qr_token?: string;
  created_via: string;
  checked_in_at: string | null;
  checkins?: (KidCheckinAttributes & { id: string })[];
}
export type KidCheckinBatchResource = ApiResource<KidCheckinBatchAttributes>;

export interface KidPickupPersonAttributes {
  family_id: number;
  member_id: number | null;
  is_guardian: boolean;
  name: string;
  relationship: string | null;
  document_last4: string | null;
  has_photo: boolean;
  expires_at: string | null;
}
export type KidPickupPersonResource = ApiResource<KidPickupPersonAttributes>;

export interface KidPickupRequestAttributes {
  kid_checkin_id: number;
  person_name: string;
  status: "pending" | "approved" | "rejected";
  child_name: string | null;
  room_name: string | null;
  decided_at: string | null;
  created_at: string | null;
}
export type KidPickupRequestResource = ApiResource<KidPickupRequestAttributes>;
