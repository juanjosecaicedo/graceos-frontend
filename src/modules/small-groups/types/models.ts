import { ApiCollection, ApiMeta, ApiResource } from "@/types/Api";

export type SmallGroupCategory = "general" | "youth" | "couples" | "men" | "women" | "kids";
export type SmallGroupMeetingDay =
  | "monday" | "tuesday" | "wednesday" | "thursday" | "friday" | "saturday" | "sunday";
export type SmallGroupStatus = "active" | "inactive";

export interface SmallGroupMemberSummary {
  id: number;
  member_id: number;
  first_name?: string;
  last_name?: string;
  full_name?: string;
  role: "member" | "co_leader" | "leader";
  status: "pending" | "active" | "left";
  joined_at: string | null;
}

export interface SmallGroupSessionAttributes {
  small_group_id: number;
  date: string;
  topic: string;
  notes: string | null;
  visitors_count: number;
  attendances_count?: number;
  created_at: string;
}

export type SmallGroupSessionResource = ApiResource<SmallGroupSessionAttributes>;

export interface SmallGroupAttributes {
  church_id: number;
  leader_member_id: number | null;
  host_member_id: number | null;
  name: string;
  description: string | null;
  category: SmallGroupCategory | null;
  meeting_day: SmallGroupMeetingDay | null;
  meeting_time: string | null;
  address: string | null;
  capacity: number | null;
  is_open: boolean;
  status: SmallGroupStatus;
  members_count: number;
  church?: { id: number; name: string } | null;
  leader_member?: { id: number; full_name: string } | null;
  host_member?: { id: number; full_name: string } | null;
  members?: SmallGroupMemberSummary[];
  recent_sessions?: SmallGroupSessionResource[];
  created_at: string;
  updated_at: string;
}

export type SmallGroupResource = ApiResource<SmallGroupAttributes>;
export type SmallGroupsCollection = ApiCollection<SmallGroupAttributes, ApiMeta<SmallGroupResource>>;
