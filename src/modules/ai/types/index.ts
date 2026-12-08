import { ApiResource } from "@/types/Api";

export * from "./ai-keys";

export type AiProviderValue =
  | "anthropic" | "openai" | "gemini" | "deepseek" | "mistral" | "groq" | "openrouter" | "xai";

export interface AiProviderOption {
  value: AiProviderValue;
  label: string;
  models: { default: string; cheapest: string; smartest: string };
}

/** As returned by Laravel. The API key itself is never sent back, only a hint. */
export interface AiSettings {
  ai_enabled: boolean;
  ai_provider: AiProviderValue;
  ai_model: string;
  ai_daily_challenge_enabled: boolean;
  ai_daily_challenge_instructions: string;
  has_api_key: boolean;
  api_key_hint: string | null;
  is_ready: boolean;
  providers: AiProviderOption[];
}

export interface UpdateAiSettingsData {
  ai_enabled: boolean;
  ai_provider: AiProviderValue;
  ai_model: string;
  ai_daily_challenge_enabled: boolean;
  ai_daily_challenge_instructions: string;
  api_key?: string;
  remove_api_key?: boolean;
}

export interface AiStatus {
  is_ready: boolean;
  features: { daily_challenges: boolean; assistant?: boolean };
}

export interface AiConnectionTestResult {
  message: string;
  data: { model: string | null; latency_ms: number };
}

export type AiGenerationStatus = "pending" | "processing" | "completed" | "failed";

export interface AiGenerationAttributes<TInput = Record<string, unknown>, TOutput = Record<string, unknown>> {
  feature: string;
  status: AiGenerationStatus;
  church_id: number | null;
  input: TInput;
  output: TOutput | null;
  error_code: string | null;
  error_message: string | null;
  provider: string | null;
  model: string | null;
  input_tokens: number;
  output_tokens: number;
  duration_ms: number | null;
  completed_at: string | null;
  created_at: string;
}

export type AiGenerationResource<TInput = Record<string, unknown>, TOutput = Record<string, unknown>> =
  ApiResource<AiGenerationAttributes<TInput, TOutput>>;
