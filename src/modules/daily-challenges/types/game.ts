export type MissionMetric =
  | "answer" | "correct" | "combo" | "early" | "perfect_day" | "practice" | "days" | "weekly_correct"
  | "passages" | "perfect_passage";

export interface ChallengeMission {
  id: number;
  metric: MissionMetric;
  title: string;
  frequency: "daily" | "weekly";
  target: number;
  reward_points: number;
  reward_freeze: boolean;
  is_active: boolean;
  position: number;
  given_count: number;
  completion_rate: number | null;
}

export interface MissionsResponse {
  data: ChallengeMission[];
  meta: {
    today: { given: number; completed: number; chests: number };
    active: number;
    total: number;
  };
}

export type UpdateMissionData = Partial<Pick<ChallengeMission, "target" | "reward_points" | "reward_freeze" | "is_active">>;

export interface LeagueGroupRow {
  id: number;
  division: number;
  division_name: string;
  number: number;
  church_name: string | null;
  members_count: number;
  leader_name: string | null;
  leader_points: number | null;
  points_sum: number;
  closed: boolean;
}

export interface LeaguesResponse {
  data: LeagueGroupRow[];
  meta: {
    week_start: string;
    week_end: string;
    is_current: boolean;
    members: number;
    groups: number;
    average_points: number;
    promoted_last_week: number;
    demoted_last_week: number;
    divisions: { division: number; name: string; members: number }[];
  };
}

export type BadgeKey = "streak" | "correct" | "perfect" | "books" | "early" | "missions" | "league" | "champion" | "cell" | "memorizer" | "friends";

export interface ChallengeBadge {
  badge: BadgeKey;
  name: string;
  metric: string;
  thresholds: number[];
  enabled: boolean;
  holders: number;
  holders_by_level: number[];
}

export interface BadgesResponse {
  data: ChallengeBadge[];
  meta: { badges_enabled: boolean };
}
