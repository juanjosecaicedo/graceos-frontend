export interface StationChild {
  id: number;
  first_name: string;
  full_name: string;
  birth_date: string | null;
  age_months: number | null;
  allergies: string | null;
  medical_notes: string | null;
  suggested_room: { id: number; name: string } | null;
}

export interface StationFamily {
  family: { id: number; name: string };
  guardians: { id: number; full_name: string; phone: string | null }[];
  children: StationChild[];
  today: {
    id: number;
    service_id: number | null;
    created_via: string;
    checked_in_at: string | null;
    checkins: { member_id: number; kid_room_id: number | null; status: string }[];
  } | null;
}

export interface TodayService {
  id: number;
  name: string;
  start_time: string;
  end_time: string | null;
}

export interface KidsCheckinLive {
  date: string;
  in_rooms: number;
  checked_out: number;
  families: number;
  rooms: { id: number; name: string; capacity: number | null; kids_per_teacher: number | null; in_room: number; allergies: number }[];
  pending_pickups: { id: string; attributes: import("./models").KidPickupRequestAttributes }[];
  unanswered_alerts: { id: number; kid_checkin_id: number; child_name: string; room_name: string | null; reason_label: string; created_at: string | null }[];
}

export interface KidsCheckinSettings {
  church_id: number;
  require_code: boolean;
  show_pickup_photo: boolean;
  leader_approves_unlisted: boolean;
  notify_family_on_checkout: boolean;
  allow_precheckin: boolean;
  auto_assign_room: boolean;
  block_when_full: boolean;
  open_minutes_before: number;
  print_allergy_on_label: boolean;
  print_guardian_label: boolean;
  send_digital_label: boolean;
}
