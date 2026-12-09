import { ApiCollection, ApiResource } from "@/types/Api";
import { CompetitionStanding } from "./competition-detail";

export type CompetitionStatus = "scheduled" | "active" | "finished";
export type CompetitionStage = "draft" | "applications" | "voting" | "scheduled" | "active" | "finished";
export type CompetitionScope = "cells" | "churches";
export type CompetitionScoring = "average" | "total";

export interface GroupCompetitionAttributes {
  scope: CompetitionScope;
  stage: CompetitionStage;
  church_id: number | null;
  church_name?: string | null;
  church_ids?: number[];
  churches?: { id: number; name: string }[];
  churches_count?: number;
  name: string;
  description: string | null;
  image_url: string | null;
  published_at: string | null;
  has_representatives: boolean;
  seats: number;
  applications_start_on: string | null;
  applications_end_on: string | null;
  voting_start_on: string | null;
  voting_end_on: string | null;
  questions_per_day: number;
  elected_at: string | null;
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
  candidates_count?: number;
  elected_count?: number;
  questions_count?: number;
  can_manage: boolean;
  standings?: CompetitionStanding[];
  created_at: string;
}

export type GroupCompetitionResource = ApiResource<GroupCompetitionAttributes>;
export type GroupCompetitionsCollection = ApiCollection<GroupCompetitionAttributes>;

export interface SaveGroupCompetitionData {
  scope: CompetitionScope;
  church_id: number | null;
  church_ids: number[];
  name: string;
  description: string | null;
  starts_on: string;
  ends_on: string;
  scoring: CompetitionScoring;
  prize: string | null;
  quorum_percent: number;
  all_groups: boolean;
  small_group_ids: number[];
  notify_members: boolean;
  has_representatives: boolean;
  seats: number;
  applications_start_on: string | null;
  applications_end_on: string | null;
  voting_start_on: string | null;
  voting_end_on: string | null;
  questions_per_day: number;
}

export interface GroupCompetitionFilters extends Record<string, unknown> {
  church_id?: number | string;
  scope?: CompetitionScope;
  page?: number;
  per_page?: number;
}
