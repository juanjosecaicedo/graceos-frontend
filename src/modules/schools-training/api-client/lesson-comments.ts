import { BaseApi } from "@/lib/api/baseApi";
import {
  LessonComment,
  LessonCommentFilters,
  LessonCommentsResponse,
  ModerateLessonCommentData,
  ReplyLessonCommentData,
} from "../types";

/** Lesson discussion moderation via /api/course-lesson-comments. */
class LessonCommentsApi extends BaseApi {
  constructor() {
    super("/api");
  }

  async index(filters: LessonCommentFilters): Promise<LessonCommentsResponse> {
    return this.request(`/course-lesson-comments?${this.createQueryStringFromFilters(filters)}`, { method: "GET" });
  }

  async reply(data: ReplyLessonCommentData): Promise<{ data: LessonComment }> {
    return this.request("/course-lesson-comments", { method: "POST", body: JSON.stringify(data) });
  }

  async moderate(id: number, data: ModerateLessonCommentData): Promise<{ data: LessonComment }> {
    return this.request(`/course-lesson-comments/${id}`, { method: "PATCH", body: JSON.stringify(data) });
  }

  async remove(id: number): Promise<void> {
    await this.request(`/course-lesson-comments/${id}`, { method: "DELETE" });
  }
}

export const lessonCommentsApi = new LessonCommentsApi();
