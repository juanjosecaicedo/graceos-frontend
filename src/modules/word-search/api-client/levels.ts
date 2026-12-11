import { CrudApi } from "@/lib/api/CrudApi";
import {
  CreateWordSearchLevelData,
  WordSearchLevelData,
  WordSearchLevelResource,
  WordSearchPreview,
} from "../types";

class WordSearchLevelsApi extends CrudApi<
  { data: WordSearchLevelResource },
  never,
  Record<string, never>,
  CreateWordSearchLevelData,
  WordSearchLevelData
> {
  constructor() {
    super("/api", "/word-search/levels");
  }

  /** Builds the grid without saving; send the returned seed when saving to keep it. */
  preview(data: Partial<WordSearchLevelData>): Promise<{ data: WordSearchPreview }> {
    return this.request("/word-search/levels/preview", { method: "POST", body: JSON.stringify(data) });
  }
}

export const wordSearchLevelsApi = new WordSearchLevelsApi();
