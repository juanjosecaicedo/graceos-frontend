import { ApiResource } from "@/types/Api";

export interface FeedbackAttributes {
  message: string;
  type: "bug_report" | "feature_idea" | "general";
  status: "pending" | "reviewed" | "resolved";
  user_id: number;
  created_at: string;
  updated_at: string;
}

export type FeedbackResource = ApiResource<FeedbackAttributes>;

export interface FeedbackResponse {
  message: string | null;
  feedback?: FeedbackResource;
  data?: FeedbackResource;
}

export interface CreateFeedbackInput {
  message: string;
  type: "bug_report" | "feature_idea" | "general";
}

export interface UpdateFeedbackInput {
  message?: string;
  type?: "bug_report" | "feature_idea" | "general";
  status?: "pending" | "reviewed" | "resolved";
}
