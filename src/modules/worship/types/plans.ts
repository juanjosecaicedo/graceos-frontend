import { ApiCollection, ApiResource } from "@/types/Api";

export type WorshipPlanStatus = "draft" | "published";
export type WorshipAssignmentStatus = "pending" | "accepted" | "declined";
export type WorshipSetlistItemType = "song" | "moment";
export type WorshipAvailabilityStatus = "available" | "unavailable" | "busy";

export interface WorshipPlanAssignment {
  id: number;
  worship_plan_id: number;
  member_id: number;
  full_name: string;
  color: string | null;
  avatar_url?: string | null;
  worship_position_id: number;
  position_name: string;
  group_name: string | null;
  leads_worship: boolean;
  worship_team_id: number | null;
  status: WorshipAssignmentStatus;
  responded_at: string | null;
  decline_reason: string | null;
}

export interface WorshipSetlistItem {
  id: number;
  position: number;
  type: WorshipSetlistItemType;
  title: string;
  description: string | null;
  song_id: number | null;
  artist: string | null;
  key: string | null;
  default_key: string | null;
  key_overridden: boolean;
  tempo: number | null;
  time_signature: string | null;
  duration_minutes: number | null;
  lead_member_id: number | null;
  lead_name: string | null;
}

export interface WorshipPlanAttributes {
  church_id: number;
  title: string;
  event_id: number | null;
  service_id: number | null;
  starts_at: string;
  ends_at: string | null;
  status: WorshipPlanStatus;
  published_at: string | null;
  published_by: string | null;
  notes: string | null;
  assignments_count?: number;
  assignments?: WorshipPlanAssignment[];
  setlist?: WorshipSetlistItem[];
  can_edit_setlist?: boolean;
}

export type WorshipPlanResource = ApiResource<WorshipPlanAttributes>;
export type WorshipPlanCollection = ApiCollection<WorshipPlanAttributes>;
