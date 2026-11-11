import { CrudApi } from "@/lib/api/CrudApi";
import type {
  DailyVerseFallbackCollection,
  DailyVerseFallbackResource,
  FallbackVerseInput,
  PresignedUploadData,
} from "../types";

class DailyVerseFallbackVersesApi extends CrudApi<
  { data: DailyVerseFallbackResource; message?: string },
  DailyVerseFallbackCollection,
  Record<string, unknown>,
  FallbackVerseInput,
  FallbackVerseInput
> {
  constructor() {
    super("/api/daily-verses", "/fallback-verses");
  }

  async presignUpload(payload: {
    extension: string;
    mime_type: string;
    size_bytes: number;
  }): Promise<{ data: PresignedUploadData }> {
    return this.request(`${this.resourcePath}/presign-upload`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }
}

export const dailyVerseFallbackVersesApi = new DailyVerseFallbackVersesApi();

