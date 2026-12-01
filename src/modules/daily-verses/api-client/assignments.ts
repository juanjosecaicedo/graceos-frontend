import { CrudApi } from "@/lib/api/CrudApi";
import type {
  CreateDailyVerseAssignmentInput,
  DailyVerseAssignmentCollection,
  DailyVerseAssignmentFilters,
  DailyVerseAssignmentResource,
  DailyVerseMemberSuggestionCollection,
  UpdateDailyVerseAssignmentInput,
} from "../types";

export class DailyVerseAssignmentsApi extends CrudApi<
  { data: DailyVerseAssignmentResource; message?: string },
  DailyVerseAssignmentCollection,
  DailyVerseAssignmentFilters,
  CreateDailyVerseAssignmentInput,
  UpdateDailyVerseAssignmentInput
> {
  constructor() {
    super("/api/daily-verses", "/assignments");
  }

  async action(
    id: string | number,
    actionName: "notify" | "reassign" | "cancel" | "approve" | "request-changes" | "publish" | "resend-link",
    payload: Record<string, unknown> = {},
  ): Promise<{ data: DailyVerseAssignmentResource; message?: string }> {
    return this.request(`${this.resourcePath}/${id}/${actionName}`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  async getSuggestedMembers(params: {
    search?: string;
    church_id?: number;
    only_with_contact?: boolean;
    page?: number;
    per_page?: number;
  }): Promise<DailyVerseMemberSuggestionCollection> {
    const query = this.createQueryStringFromFilters(params);
    const qs = query ? `?${query}` : "";
    return this.request<DailyVerseMemberSuggestionCollection>(`/members${qs}`, {
      method: "GET",
    });
  }
}

export const dailyVerseAssignmentsApi = new DailyVerseAssignmentsApi();

