import { BaseApi } from "@/lib/api/baseApi";
import type {
  DailyVerseCommentCollection,
  DailyVerseCommentFilters,
  DailyVerseCommentResource,
} from "../types";

class DailyVerseCommentsApi extends BaseApi {
  constructor() {
    super("/api/daily-verses");
  }

  async list(
    dailyVerseId: string | number,
    filters: DailyVerseCommentFilters = {},
  ): Promise<DailyVerseCommentCollection> {
    const qs = this.createQueryStringFromFilters(filters as Record<string, unknown>);
    return this.request(`/${dailyVerseId}/comments${qs ? `?${qs}` : ""}`, { method: "GET" });
  }

  async setHidden(
    dailyVerseId: string | number,
    commentId: string | number,
    hidden: boolean,
  ): Promise<{ data: DailyVerseCommentResource; message?: string }> {
    return this.request(`/${dailyVerseId}/comments/${commentId}`, {
      method: "PATCH",
      body: JSON.stringify({ hidden }),
    });
  }

  async remove(dailyVerseId: string | number, commentId: string | number): Promise<{ message?: string }> {
    return this.request(`/${dailyVerseId}/comments/${commentId}`, { method: "DELETE" });
  }
}

export const dailyVerseCommentsApi = new DailyVerseCommentsApi();
