import type { ApiCollection, ApiResource } from "@/types/Api";

export type DailyVerseReactionType = "love" | "pray" | "amen" | "praise";

export const DAILY_VERSE_REACTION_TYPES: DailyVerseReactionType[] = [
  "love",
  "pray",
  "amen",
  "praise",
];

export interface DailyVerseEngagementSummary {
  reactions: Record<DailyVerseReactionType, number>;
  reactions_total: number;
  comments_count: number;
  my_reaction?: DailyVerseReactionType | null;
}

export interface DailyVerseGlobalEngagement {
  reactions_total: number;
  comments_total: number;
  hidden_comments_total: number;
}

export interface DailyVerseCommentAttributes {
  daily_verse_id: number;
  author_name: string;
  is_anonymous: boolean;
  body: string;
  is_mine: boolean;
  created_at: string;
  member_id?: number | null;
  is_hidden?: boolean;
  hidden_at?: string | null;
  hidden_by_name?: string | null;
}

export type DailyVerseCommentResource = ApiResource<DailyVerseCommentAttributes>;
export type DailyVerseCommentCollection = ApiCollection<DailyVerseCommentAttributes>;

export interface DailyVerseCommentFilters {
  page?: number;
  per_page?: number;
  hidden?: boolean;
}
