import { BaseApi } from "@/lib/api/baseApi";
import {
  PrayerEncouragementAction,
  PrayerEncouragementResource,
  PrayerEncouragementsCollection,
  PrayerInteractionsCollection,
  PrayerRequestStatistics,
  PrayerRequestUpdatesCollection,
  PrayerWallSettings,
  UpdatePrayerWallSettingsData,
} from "../types";

type Page = { page?: number; per_page?: number };

const toQuery = (params: Record<string, unknown>) =>
  new URLSearchParams(
    Object.entries(params)
      .filter(([, v]) => v !== undefined && v !== null && v !== "")
      .map(([k, v]) => [k, String(v)])
  ).toString();

/** Settings, statistics and activity of the prayer wall. */
class PrayerWallApi extends BaseApi {
  constructor() {
    super("/api");
  }

  statistics(): Promise<{ data: PrayerRequestStatistics }> {
    return this.request("/prayer-requests/statistics");
  }

  settings(churchId?: number): Promise<{ data: PrayerWallSettings }> {
    return this.request(`/prayer-requests/settings?${toQuery({ church_id: churchId })}`);
  }

  updateSettings(data: UpdatePrayerWallSettingsData): Promise<{ data: PrayerWallSettings }> {
    return this.request("/prayer-requests/settings", { method: "PUT", body: JSON.stringify(data) });
  }

  updates(id: string | number, page: Page = {}): Promise<PrayerRequestUpdatesCollection> {
    return this.request(`/prayer-requests/${id}/updates?${toQuery(page)}`);
  }

  encouragements(id: string | number, page: Page = {}): Promise<PrayerEncouragementsCollection> {
    return this.request(`/prayer-requests/${id}/encouragements?${toQuery(page)}`);
  }

  prayers(id: string | number, page: Page = {}): Promise<PrayerInteractionsCollection> {
    return this.request(`/prayer-requests/${id}/prayers?${toQuery(page)}`);
  }

  moderateEncouragement(
    id: string | number,
    action: PrayerEncouragementAction
  ): Promise<{ data: PrayerEncouragementResource }> {
    return this.request(`/prayer-encouragements/${id}/moderate`, {
      method: "POST",
      body: JSON.stringify({ action }),
    });
  }
}

export const prayerWallApi = new PrayerWallApi();
