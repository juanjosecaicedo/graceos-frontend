import { CrudApi } from "@/lib/api/CrudApi";
import { WordSearchThemeData, WordSearchThemeResource } from "../types";

class WordSearchThemesApi extends CrudApi<
  { data: WordSearchThemeResource },
  { data: WordSearchThemeResource[] },
  Record<string, never>,
  WordSearchThemeData,
  WordSearchThemeData
> {
  constructor() {
    super("/api", "/word-search/themes");
  }
}

export const wordSearchThemesApi = new WordSearchThemesApi();
