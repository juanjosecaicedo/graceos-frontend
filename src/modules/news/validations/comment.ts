import { z } from "zod";

export const buildNewsCommentSchema = (t: (key: string) => string) =>
  z.object({
    body: z.string().trim().min(1, t("news.comments.required")).max(2000, t("news.comments.too_long")),
  });

export type NewsCommentFormData = z.infer<ReturnType<typeof buildNewsCommentSchema>>;
