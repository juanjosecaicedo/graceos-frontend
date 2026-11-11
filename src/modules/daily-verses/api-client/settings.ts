import { BaseApi } from "@/lib/api/baseApi";
import type { DailyVerseSettings } from "../types";

class DailyVerseSettingsApi extends BaseApi {
  constructor() {
    super("/api/daily-verses");
  }

  async getSettings(): Promise<{ data: DailyVerseSettings }> {
    return this.request<{ data: DailyVerseSettings }>("/settings", {
      method: "GET",
    });
  }

  async updateSettings(
    payload: Partial<DailyVerseSettings>,
  ): Promise<{ message: string; data: DailyVerseSettings }> {
    return this.request<{ message: string; data: DailyVerseSettings }>("/settings", {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  }
}

class ChurchDailyVerseToggleApi extends BaseApi {
  constructor() {
    super("/api/churches");
  }

  async toggle(churchId: string | number, enabled: boolean) {
    return this.request(`/${churchId}/daily-verse`, {
      method: "PATCH",
      body: JSON.stringify({ daily_verse_enabled: enabled }),
    });
  }
}

export const dailyVerseSettingsApi = new DailyVerseSettingsApi();
export const churchDailyVerseToggleApi = new ChurchDailyVerseToggleApi();

