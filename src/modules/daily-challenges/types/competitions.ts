import { ApiCollection, ApiResource } from "@/types/Api";

export type CompetitionStatus = "scheduled" | "active" | "finished";
export type CompetitionScoring = "average" | "total";

export interface CompetitionStanding {
  rank: number;
  small_group_id: number;
  name: string;
  leader_name: string | null;
  members_count: number;
  total_points: number;
  score: number;
  answered_today: number;
  group_streak: number;
}

export interface GroupCompetitionAttributes {
  church_id: number;
  church_name?: string | null;
  name: string;
  starts_on: string;
  ends_on: string;
  status: CompetitionStatus;
  scoring: CompetitionScoring;
  prize: string | null;
  quorum_percent: number;
  all_groups: boolean;
  small_group_ids?: number[];
  notify_members: boolean;
  finished_at: string | null;
  winner_name?: string | null;
  leader?: { name: string; score: number } | null;
  groups_count?: number;
  standings?: CompetitionStanding[];
  created_at: string;
}

export type GroupCompetitionResource = ApiResource<GroupCompetitionAttributes>;
export type GroupCompetitionsCollection = ApiCollection<GroupCompetitionAttributes>;

export interface SaveGroupCompetitionData {
  church_id: number;
  name: string;
  starts_on: string;
  ends_on: string;
  scoring: CompetitionScoring;
  prize: string | null;
  quorum_percent: number;
  all_groups: boolean;
  small_group_ids: number[];
  notify_members: boolean;
}

export interface GroupCompetitionFilters extends Record<string, unknown> {
  church_id?: number | string;
  page?: number;
  per_page?: number;
}
