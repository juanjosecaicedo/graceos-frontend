import { z } from "zod";

export type ModerationActionMode = "delete_verse" | "remove_video";

export function createModerationReasonSchema(maxMessage: string) {
  return z.object({
    reason: z.string().trim().max(1000, maxMessage).optional().or(z.literal("")),
  });
}

export type ModerationReasonFormValues = z.infer<ReturnType<typeof createModerationReasonSchema>>;
