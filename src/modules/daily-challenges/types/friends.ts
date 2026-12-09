import { ApiCollection, ApiResource } from "@/types/Api";

export type FriendChallengeStage = "pending" | "lobby" | "active" | "finished" | "cancelled";
export type FriendChallengeFormat = "teams" | "solo";
export type FriendChallengeScope = "church" | "network";
export type FriendChallengeCover = "flame" | "star" | "bible" | "crown" | "mountain" | "leaf";

/** A challenge members created for friends, as the panel lists it. */
export interface FriendChallengeAttributes {
  name: string;
  cover: FriendChallengeCover;
  format: FriendChallengeFormat;
  scope: FriendChallengeScope;
  stage: FriendChallengeStage;
  creator_name: string;
  church_id: number | null;
  church_name: string | null;
  starts_on: string;
  ends_on: string;
  teams_count: number;
  players_count: number;
  invited_count: number;
  open_reports_count: number;
  cancel_reason: string | null;
  winner_name: string | null;
  created_at: string;
}

export interface FriendChallengeStats {
  running: number;
  running_teams: number;
  running_solo: number;
  players: number;
  players_percent: number | null;
  forming: number;
  pending_invitations: number;
  pending_approval: number;
  open_reports: number;
  nudges_week: number;
  nudges_answered_percent: number | null;
}

export type FriendChallengeResource = ApiResource<FriendChallengeAttributes>;
export type FriendChallengesCollection = ApiCollection<FriendChallengeAttributes> & { stats: FriendChallengeStats };

export interface FriendReportAttributes {
  target: "challenge" | "team";
  reported_name: string;
  challenge_id: number;
  challenge_name: string;
  team_id: number | null;
  reporter_name: string;
  reason: string | null;
  status: "open" | "resolved" | "dismissed";
  created_at: string;
}

export type FriendReportsCollection = { data: ApiResource<FriendReportAttributes>[] };

export type FriendReportAction = { action: "rename"; name: string } | { action: "cancel" | "dismiss" };
