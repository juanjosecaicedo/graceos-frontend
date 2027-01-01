import { BaseApi } from "@/lib/api/baseApi";
import type {
  DailyVerseAttributes,
  PresignedUploadData,
  PublicContentData,
  PublicRespondData,
  SubmitDailyVerseContentInput,
} from "../types";
import type {
  MultipartUploadData,
  PresignVideoInput,
  VideoUploadFailureInput,
} from "../types/video-upload";
import type { ApiResource } from "@/types/Api";

class DailyVersePublicLinksApi extends BaseApi {
  constructor() {
    super("/api/daily-verse");
  }

  async getRespond(token: string): Promise<{ data: PublicRespondData }> {
    return this.request(`/respond/${token}`, { method: "GET" });
  }

  async submitRespond(
    token: string,
    payload: { decision: "accept" | "reject"; reason?: string },
  ): Promise<{
    message: string;
    data: {
      decision: "accept" | "reject";
      status: string;
      content_token: string | null;
      redirect_path: string | null;
    };
  }> {
    return this.request(`/respond/${token}`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  async getContent(token: string): Promise<{ data: PublicContentData }> {
    return this.request(`/content/${token}`, { method: "GET" });
  }

  async presignContentVideo(
    token: string,
    payload: { extension: string; mime_type: string; size_bytes: number },
  ): Promise<{ data: PresignedUploadData }> {
    return this.request(`/content/${token}/presign-upload`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  async startMultipartUpload(token: string, payload: PresignVideoInput): Promise<{ data: MultipartUploadData }> {
    return this.request(`/content/${token}/multipart-upload`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  async resumeMultipartUpload(token: string, upload_token: string): Promise<{ data: MultipartUploadData }> {
    return this.request(`/content/${token}/multipart-upload/resume`, {
      method: "POST",
      body: JSON.stringify({ upload_token }),
    });
  }

  async completeMultipartUpload(token: string, upload_token: string): Promise<{ data: { path: string } }> {
    return this.request(`/content/${token}/multipart-upload/complete`, {
      method: "POST",
      body: JSON.stringify({ upload_token }),
    });
  }

  async reportUploadFailure(token: string, payload: VideoUploadFailureInput): Promise<void> {
    await this.request(`/content/${token}/upload-failures`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  async submitContent(
    token: string,
    payload: SubmitDailyVerseContentInput,
  ): Promise<{ message: string; data: ApiResource<DailyVerseAttributes> }> {
    return this.request(`/content/${token}`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }
}

export const dailyVersePublicLinksApi = new DailyVersePublicLinksApi();

