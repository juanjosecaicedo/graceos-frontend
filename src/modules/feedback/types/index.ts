import { Feedback } from "../db-schema/feedbacks";
import { CreateFeedbackInput, UpdateFeedbackInput, FeedbackQueryInput } from "../validations/feedbackValidation";

/**
 * List response type for feedbacks
 */
export interface FeedbackListResponse {
  data: Feedback[];
  total: number;
  page: number;
  perPage: number;
}

/**
 * Single item response wrapper (matches standard API response)
 */
export interface FeedbackItemResponse {
  data: Feedback;
}

/**
 * Re-exporting validation types for convenience
 */
export type { CreateFeedbackInput, UpdateFeedbackInput, FeedbackQueryInput };
