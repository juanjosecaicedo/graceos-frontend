import { CrudApi } from "@/lib/api/CrudApi";
import {
  CreateReadingPlanData,
  CreateReadingPlanDayData,
  ReadingPlanDayResource,
  ReadingPlanFilters,
  ReadingPlanResource,
  ReadingPlansCollection,
  UpdateReadingPlanData,
} from "../types";

class ReadingPlansApi extends CrudApi<
  { data: ReadingPlanResource },
  ReadingPlansCollection,
  ReadingPlanFilters,
  CreateReadingPlanData,
  UpdateReadingPlanData
> {
  constructor() {
    super("/api", "/reading-plans");
  }

  async addDay(
    planId: string | number,
    data: CreateReadingPlanDayData
  ): Promise<{ data: ReadingPlanDayResource }> {
    return this.request(`/reading-plans/${planId}/days`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async removeDay(planId: string | number, dayId: string | number): Promise<void> {
    return this.request(`/reading-plans/${planId}/days/${dayId}`, {
      method: "DELETE",
    });
  }
}

export const readingPlansApi = new ReadingPlansApi();
