import { CrudApi } from "@/lib/api/CrudApi";
import {
  ReplaceWorshipSetlistItem,
  StoreWorshipPlanPayload,
  WorshipAvailabilityEntry,
  WorshipPlanCollection,
  WorshipPlanFilters,
  WorshipPlanResource,
  WorshipPlanSource,
} from "../types";

export class WorshipPlansApi extends CrudApi<
  { data: WorshipPlanResource },
  WorshipPlanCollection,
  WorshipPlanFilters,
  StoreWorshipPlanPayload,
  { title?: string; notes?: string | null }
> {
  constructor() {
    super("/api/worship/", "plans");
  }

  getSources(church_id: number, from?: string, to?: string) {
    const qs = this.createQueryStringFromFilters({ church_id, from, to });
    return this.request<{ data: WorshipPlanSource[] }>(`plan-sources?${qs}`);
  }

  publish(id: string | number) {
    return this.request<{ data: WorshipPlanResource }>(`plans/${id}/publish`, {
      method: "POST",
    });
  }

  replaceSetlist(id: string | number, items: ReplaceWorshipSetlistItem[]) {
    return this.request<{ data: WorshipPlanResource }>(`plans/${id}/setlist`, {
      method: "PUT",
      body: JSON.stringify({ items }),
    });
  }

  getAvailability(id: string | number) {
    return this.request<{ data: WorshipAvailabilityEntry[] }>(
      `plans/${id}/availability`,
    );
  }

  assign(
    planId: string | number,
    payload: {
      member_id: number;
      worship_position_id: number;
      worship_team_id?: number | null;
      force?: boolean;
    },
  ) {
    return this.request<unknown>(`plans/${planId}/assignments`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  removeAssignment(assignmentId: string | number) {
    return this.request<{ message: string }>(`assignments/${assignmentId}`, {
      method: "DELETE",
    });
  }

  openChat(planId: number) {
    return this.request<{ data?: { id: number }; id?: number }>(
      "../chat/conversations/subject",
      {
        method: "POST",
        body: JSON.stringify({ subject_type: "worship_plan", subject_id: planId }),
      },
    );
  }
}

export const worshipPlansApi = new WorshipPlansApi();
