import { BaseApi } from "@/lib/api/baseApi";
import {
  NewsComment,
  NewsCommentsResponse,
  NewsEngagement,
  NewsSummary,
  PostNewsCommentData,
} from "../types";

type Id = string | number;

/** Likes, saves, shares and comments of the news via /api/news. */
class NewsEngagementApi extends BaseApi {
  constructor() {
    super("/api/news");
  }

  async summary(): Promise<{ data: NewsSummary }> {
    return this.request("/summary", { method: "GET" });
  }

  async setLiked(id: Id, liked: boolean): Promise<{ data: NewsEngagement }> {
    return this.request(`/${id}/like`, { method: liked ? "PUT" : "DELETE" });
  }

  async setSaved(id: Id, saved: boolean): Promise<{ data: NewsEngagement }> {
    return this.request(`/${id}/save`, { method: saved ? "PUT" : "DELETE" });
  }

  async share(id: Id): Promise<{ data: NewsEngagement }> {
    return this.request(`/${id}/share`, { method: "POST" });
  }

  async setCommentsEnabled(id: Id, comments_enabled: boolean): Promise<{ data: { comments_enabled: boolean } }> {
    return this.request(`/${id}/comments-setting`, { method: "PATCH", body: JSON.stringify({ comments_enabled }) });
  }

  async comments(id: Id, page: number): Promise<NewsCommentsResponse> {
    return this.request(`/${id}/comments?page=${page}&per_page=10`, { method: "GET" });
  }

  async postComment(id: Id, data: PostNewsCommentData): Promise<{ data: NewsComment }> {
    return this.request(`/${id}/comments`, { method: "POST", body: JSON.stringify(data) });
  }

  async setCommentHidden(id: Id, comment_id: number, is_hidden: boolean): Promise<{ data: NewsComment }> {
    return this.request(`/${id}/comments/${comment_id}`, { method: "PATCH", body: JSON.stringify({ is_hidden }) });
  }

  async removeComment(id: Id, comment_id: number): Promise<void> {
    await this.request(`/${id}/comments/${comment_id}`, { method: "DELETE" });
  }

  async setCommentLiked(id: Id, comment_id: number, liked: boolean): Promise<{ data: NewsComment }> {
    return this.request(`/${id}/comments/${comment_id}/like`, { method: liked ? "PUT" : "DELETE" });
  }
}

export const newsEngagementApi = new NewsEngagementApi();
