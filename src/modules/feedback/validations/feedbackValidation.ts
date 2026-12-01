export const FEEDBACK_MAX_LENGTH = 2000;

export const FEEDBACK_TYPES = ["bug_report", "feature_idea", "general"] as const;
export type FeedbackType = (typeof FEEDBACK_TYPES)[number];

export const FEEDBACK_STATUSES = ["pending", "reviewed", "resolved"] as const;
export type FeedbackStatus = (typeof FEEDBACK_STATUSES)[number];
