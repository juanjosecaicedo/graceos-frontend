import { ApiResource } from "@/types/Api";

export type WorshipOrganizerRole =
  | "administrative_director"
  | "music_director"
  | "scheduler"
  | "song_editor";

export interface WorshipTeamMember {
  member_id: number;
  full_name: string;
  color: string | null;
  is_leader: boolean;
}

export interface WorshipTeamAttributes {
  church_id: number;
  team_id: number;
  name: string;
  color: string | null;
  members: WorshipTeamMember[];
}

export type WorshipTeamResource = ApiResource<WorshipTeamAttributes>;

export interface AvailableWorshipTeam {
  id: number;
  name: string;
  color: string | null;
}

export interface WorshipPositionAttributes {
  church_id: number;
  name: string;
  group_name: string | null;
  leads_worship: boolean;
  sort_order: number;
}

export type WorshipPositionResource = ApiResource<WorshipPositionAttributes>;

export interface SaveWorshipPositionPayload {
  church_id?: number;
  name: string;
  group_name?: string | null;
  leads_worship?: boolean;
  sort_order?: number;
}

export interface WorshipOrganizerAttributes {
  avatar_url?: string | null;
  church_id: number;
  member_id: number;
  full_name: string;
  role: WorshipOrganizerRole;
  role_label: string;
  abilities: string[];
}

export type WorshipOrganizerResource = ApiResource<WorshipOrganizerAttributes>;

export interface StoreWorshipOrganizerPayload {
  church_id?: number;
  member_id: number;
  role: WorshipOrganizerRole;
}

export interface WorshipUnavailabilityAttributes {
  member_id: number;
  full_name: string;
  starts_at: string;
  ends_at: string;
  reason: string | null;
}

export type WorshipUnavailabilityResource =
  ApiResource<WorshipUnavailabilityAttributes>;
