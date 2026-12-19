import { BaseApi } from "@/lib/api/baseApi";
import type { DailyVerseResource } from "../types";

class DailyVerseModerationApi extends BaseApi {
  constructor() {
    super("/api/daily-verses");
  }

  async deleteVerse(
    dailyVerseId: string | number,
    reason?: string,
  ): Promise<{ message?: string }> {
    return this.request(`/${dailyVerseId}`, {
      method: "DELETE",
      body: JSON.stringify(reason ? { reason } : {}),
    });
  }

  async removeVideo(
    dailyVerseId: string | number,
    reason?: string,
  ): Promise<{ data: DailyVerseResource; message?: string }> {
    return this.request(`/${dailyVerseId}/video`, {
      method: "DELETE",
      body: JSON.stringify(reason ? { reason } : {}),
    });
  }
}

export const dailyVerseModerationApi = new DailyVerseModerationApi();
