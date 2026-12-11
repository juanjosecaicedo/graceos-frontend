import { CrudApi } from "@/lib/api/CrudApi";
import {
  WordSearchAiGeneration,
  WordSearchAiInput,
  WordSearchSummary,
  WordSearchWorldData,
  WordSearchWorldResource,
} from "../types";

class WordSearchWorldsApi extends CrudApi<
  { data: WordSearchWorldResource },
  { data: WordSearchWorldResource[] },
  Record<string, never>,
  WordSearchWorldData,
  WordSearchWorldData
> {
  constructor() {
    super("/api", "/word-search/worlds");
  }

  summary(): Promise<{ data: WordSearchSummary }> {
    return this.request("/word-search/summary", { method: "GET" });
  }

  reorder(ids: number[]): Promise<void> {
    return this.request("/word-search/worlds/order", { method: "PATCH", body: JSON.stringify({ ids }) });
  }

  reorderLevels(worldId: string | number, ids: number[]): Promise<void> {
    return this.request(`/word-search/worlds/${worldId}/levels/order`, { method: "PATCH", body: JSON.stringify({ ids }) });
  }

  /** Starts an AI generation of level proposals; poll it with aiApi.getGeneration. */
  generateWithAi(data: WordSearchAiInput): Promise<{ data: WordSearchAiGeneration }> {
    return this.request("/word-search/ai-generations", { method: "POST", body: JSON.stringify(data) });
  }
}

export const wordSearchWorldsApi = new WordSearchWorldsApi();
