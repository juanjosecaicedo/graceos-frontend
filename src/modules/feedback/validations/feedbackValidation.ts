import { z } from "zod";

const feedbackTypeEnum = z.enum(["bug_report", "feature_idea", "general"]);
const feedbackStatusEnum = z.enum(["pending", "reviewed", "resolved"]);

/**
 * Schema for creating a new feedback
 */
export const createFeedbackSchema = z.object({
  type: feedbackTypeEnum.default("general"),
  message: z.string().min(1, "El mensaje es requerido").max(2000, "El mensaje no puede superar 2000 caracteres"),
});

/**
 * Schema for updating a feedback (admin use)
 */
export const updateFeedbackSchema = z.object({
  type: feedbackTypeEnum.optional(),
  message: z.string().min(1).max(2000).optional(),
  status: feedbackStatusEnum.optional(),
});

/**
 * Schema for query parameters
 */
export const feedbacksQuerySchema = z.object({
  page: z.coerce.number().min(1).default(1),
  perPage: z.coerce.number().min(1).max(100).default(10),
  type: feedbackTypeEnum.optional(),
  status: feedbackStatusEnum.optional(),
  userId: z.coerce.number().optional(),
});

/**
 * Type inference
 */
export type CreateFeedbackInput = z.infer<typeof createFeedbackSchema>;
export type UpdateFeedbackInput = z.infer<typeof updateFeedbackSchema>;
export type FeedbackQueryInput = z.infer<typeof feedbacksQuerySchema>;
