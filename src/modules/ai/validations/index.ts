import { z } from "zod";

type TFn = (key: string, params?: Record<string, string | number>) => string;

const PROVIDERS = ["anthropic", "openai", "gemini", "deepseek", "mistral", "groq", "openrouter", "xai"] as const;

export const createAiSettingsSchema = (t: TFn) =>
  z
    .object({
      ai_enabled: z.boolean(),
      ai_provider: z.enum(PROVIDERS),
      ai_model: z
        .string()
        .trim()
        .max(100)
        .regex(/^[A-Za-z0-9._:/-]*$/, t("ai.validation.model_format")),
      api_key: z.string().trim().max(500),
      remove_api_key: z.boolean(),
      /** Not sent: whether the server already has a key, so an empty field is valid. */
      has_stored_key: z.boolean(),
      ai_daily_challenge_enabled: z.boolean(),
      ai_daily_challenge_instructions: z.string().max(2000, t("ai.validation.instructions_max")),
    })
    .refine((v) => v.api_key === "" || v.api_key.length >= 10, {
      path: ["api_key"],
      message: t("ai.validation.api_key_min"),
    })
    .refine((v) => !v.ai_enabled || v.api_key !== "" || (v.has_stored_key && !v.remove_api_key), {
      path: ["api_key"],
      message: t("ai.validation.api_key_required"),
    });

export type AiSettingsFormValues = z.infer<ReturnType<typeof createAiSettingsSchema>>;
