import { ApiRequestError } from "@/lib/api/baseApi";
import type { VideoUploadFailureReason } from "../../types/video-upload";

export class VideoUploadError extends Error {
  constructor(
    readonly reason: VideoUploadFailureReason,
    readonly http_status: number | null = null,
  ) {
    super(reason);
    this.name = "VideoUploadError";
  }
}

export function throwIfAborted(signal: AbortSignal) {
  if (signal.aborted) throw new DOMException("Aborted", "AbortError");
}

/** Worth trying again: the connection dropped, S3 was busy or a signed URL expired. */
export function isRetryable(error: unknown): boolean {
  if (error instanceof VideoUploadError) {
    if (error.reason === "http") {
      const status = error.http_status ?? 0;
      return status === 403 || status === 408 || status === 429 || status >= 500;
    }
    return error.reason === "network" || error.reason === "stalled";
  }
  if (error instanceof ApiRequestError) {
    return !error.status || error.status === 429 || error.status >= 500;
  }
  return false;
}

/** The API has no multipart support available, so the whole file goes in one request. */
export function isMultipartUnavailable(error: unknown): boolean {
  if (!(error instanceof ApiRequestError)) return false;
  const details = error.details as { error_code?: string } | undefined;
  return error.status === 503 || (error.status === 404 && !details?.error_code);
}

/** S3 no longer has the started upload, so the next attempt must begin from scratch. */
export function isUploadDiscarded(error: unknown): boolean {
  return error instanceof ApiRequestError && error.status === 422;
}
