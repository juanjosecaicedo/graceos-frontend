import { CrudApi } from "@/lib/api/CrudApi";
import {
  AnswerPrayerRequestData,
  CreatePrayerRequestData,
  ModeratePrayerRequestData,
  PrayerRequestFilters,
  PrayerRequestResource,
  PrayerRequestsCollection,
  UpdatePrayerRequestData,
} from "../types";

class PrayerRequestsApi extends CrudApi<
  { data: PrayerRequestResource },
  PrayerRequestsCollection,
  PrayerRequestFilters,
  CreatePrayerRequestData,
  UpdatePrayerRequestData
> {
  constructor() {
    super("/api", "/prayer-requests");
  }

  async moderate(
    id: string | number,
    data: ModeratePrayerRequestData
  ): Promise<{ data: PrayerRequestResource }> {
    return this.request(`/prayer-requests/${id}/moderate`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async answer(
    id: string | number,
    data: AnswerPrayerRequestData
  ): Promise<{ data: PrayerRequestResource }> {
    return this.request(`/prayer-requests/${id}/answer`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  }
}

export const prayerRequestsApi = new PrayerRequestsApi();
