import { BaseApi } from "@/lib/api/baseApi";
import {
  AiConnectionTestResult,
  AiGenerationResource,
  AiSettings,
  AiStatus,
  UpdateAiSettingsData,
} from "../types";

/** Shared AI endpoints: system settings, availability and generation progress. */
class AiApi extends BaseApi {
  constructor() {
    super("/api");
  }

  getSettings(): Promise<{ data: AiSettings }> {
    return this.request("/ai/settings", { method: "GET" });
  }

  updateSettings(data: UpdateAiSettingsData): Promise<{ data: AiSettings; message: string }> {
    return this.request("/ai/settings", { method: "PUT", body: JSON.stringify(data) });
  }

  testConnection(): Promise<AiConnectionTestResult> {
    return this.request("/ai/settings/test", { method: "POST" });
  }

  getStatus(): Promise<{ data: AiStatus }> {
    return this.request("/ai/status", { method: "GET" });
  }

  getGeneration<TInput, TOutput>(id: string): Promise<{ data: AiGenerationResource<TInput, TOutput> }> {
    return this.request(`/ai-generations/${id}`, { method: "GET" });
  }
}

export const aiApi = new AiApi();
