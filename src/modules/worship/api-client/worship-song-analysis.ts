import { BaseApi } from "@/lib/api/baseApi";
import { WorshipSongAnalysisInput, WorshipSongAnalysisResult } from "../types";

/** The smart song importer: reads pasted text or a .txt/.pdf file without saving it. */
export class WorshipSongAnalysisApi extends BaseApi {
  constructor() {
    super("/api/worship/");
  }

  analyze(input: WorshipSongAnalysisInput) {
    const form = new FormData();
    form.append("church_id", String(input.churchId));
    if ("file" in input) form.append("file", input.file, input.file.name);
    else form.append("text", input.text);
    return this.request<WorshipSongAnalysisResult>("songs/analyze", { method: "POST", body: form });
  }
}

export const worshipSongAnalysisApi = new WorshipSongAnalysisApi();
