import { dailyVersePublicLinksApi } from "../../api-client/public-links";
import { connectionDetails } from "./connection";
import { VideoUploadError } from "./errors";
import type { VideoUploader } from "./video-uploader";

/** Leaves a trace in the API log: S3 uploads never go through Laravel. Never blocks the member. */
export function reportUploadFailure(token: string, file: File, uploader: VideoUploader, error: unknown) {
  const failure = error instanceof VideoUploadError ? error : null;
  dailyVersePublicLinksApi
    .reportUploadFailure(token, {
      reason: failure?.reason ?? "unknown",
      http_status: failure?.http_status ?? null,
      size_bytes: file.size,
      uploaded_bytes: uploader.uploaded_bytes,
      part_number: uploader.part_number,
      multipart: uploader.multipart,
      ...connectionDetails(),
      user_agent: navigator.userAgent.slice(0, 500),
    })
    .catch(() => undefined);
}
